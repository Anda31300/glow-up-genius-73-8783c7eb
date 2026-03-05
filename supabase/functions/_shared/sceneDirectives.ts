/**
 * 📸 SCENE DIRECTIVES v1.0 — Presentation+Setting Couples
 *
 * Research-backed, industry-standard scene compositions for non-portrait derivatives.
 * Each directive is a COUPLED pair: subject arrangement + environment setting.
 * Decoupling them produces incoherent results (e.g., steam drama on a white e-commerce surface).
 *
 * Sources: Andrew Scrivani (NYT), David Loftus, Bon Appétit, Michelin restaurants,
 * Amazon/Shopify/Uber Eats guidelines, HeartSpeak Project, AKC/FCI standards,
 * Architectural Digest, Sotheby's, Ansel Adams, Chris Burkard, National Geographic.
 *
 * Structure: CATEGORY → DERIVATIVE → string[] of 6 prompt-ready scene directives
 */

// ═══════════════════════════════════════════════════════════════════════════
// 🍽️ FOOD CATEGORY
// ═══════════════════════════════════════════════════════════════════════════

export const FOOD_RESTAURANT_SCENES: string[] = [
  // Couple 1: The Hero Plate at 45°
  `SCENE: Single plated dish at 45-degree hero angle using clock method plating (protein at 6 o'clock nearest camera, starch at 10, garnish at 2). Dark slate or matte black table surface. Side-backlight from 8 o'clock position at 4500K warm revealing sauce gloss and protein sear marks. One polished fork at plate rim, wine glass stem barely entering frame from upper right out of focus. f/4.0 moderate depth — dish razor-sharp, candlelit restaurant background recognizable but soft.`,

  // Couple 2: The Overhead Flat Story
  `SCENE: Overhead 90-degree flat-lay of horizontally plated dish (bowl, pasta, tartare) centered with 3-4 supporting elements in loose diamond pattern — artisan bread at 11 o'clock, sauce ramekin at 2, scattered sea salt and herb leaves creating natural trail. Rustic reclaimed wood table with visible grain creating leading lines from above. Two opposing strip softboxes at 5000K neutral-warm for even illumination with subtle shadow depth. f/5.6 edge-to-edge sharpness — this is David Loftus natural editorial style.`,

  // Couple 3: The Steam Drama
  `SCENE: Hot dish (soup, ramen, risotto, freshly seared protein) positioned in frame's lower third with steam rising into upper two-thirds. Dark near-black background and matte black surface. BACKLIGHT from directly behind dish making steam glow — single strong directional source at 12 o'clock, no fill on camera side for moody drama. Dark bowl for contrast. Single chopstick or spoon partially inserted. f/2.8, 1/200s minimum to freeze steam detail. ISO 400-800 acceptable.`,

  // Couple 4: The Ingredient Story
  `SCENE: Plated dish at center with 2-3 raw ingredients visible — whole truffle being shaved, fresh herbs on stem, aged cheese wedge. Chef's table or pass with stainless steel edge at frame bottom suggesting professional kitchen. Diagonal Z-pattern arrangement from upper-left to lower-right. Side light from left at 5500K daylight, warm kitchen ambient as secondary fill. Blurred kitchen activity in background. f/3.5, 45-degree angle.`,

  // Couple 5: The Table Landscape
  `SCENE: Multiple courses (3-5 plates) arranged across table in gentle S-pattern as tasting menu progression. One dish sharp focal point, others at varying soft focus. White linen tablecloth with texture. Full table setting visible — wine glasses, silverware, napkins. Sommelier hand pouring wine at background edge. Candle flame creating warm bokeh. 35mm at f/2.8, 25-degree very low almost table-level angle for dramatic foreground-to-background depth. Available 3000-3500K warm restaurant lighting.`,

  // Couple 6: The Texture Close-Up
  `SCENE: Extreme close-up of single texture element — caramelized brulee crust, medium-rare steak cross-section, mille-feuille layers, blistered octopus skin. Only 30-40% of dish visible, rest cut by frame. Hard side light from 3 o'clock raking across surface maximizing every bubble, fiber, and glaze detail. Plate rim provides geometric structure. 100mm macro at f/5.6, 15-30 degree near eye-level with food surface. 5000K neutral for accurate color.`
];

export const FOOD_SOCIAL_SCENES: string[] = [
  // Couple 1: The Perfect Flat-Lay Brunch
  `SCENE: 3-5 brunch dishes in geometric grid from directly overhead — hero dish at rule-of-thirds intersection, coffee cup, juice glass, pastry, fruit bowl. Marble table surface (white with gray veining) visible between items. Linen napkin, fresh flowers in small vase, sunglasses as lifestyle element. Fork and knife placed diagonally. Natural indirect window light at 5000-5500K, slight shadow direction. 35mm f/5.6 edge-to-edge sharp overhead.`,

  // Couple 2: The Hand-in-Frame Connection
  `SCENE: Single hero dish (avocado toast, acai bowl, latte art) in lower half of frame with a hand reaching in holding fork about to take first bite. Minimal jewelry on hand signals personal style. Cafe table — reclaimed wood or light terrazzo. Cafe environment visible behind: other patrons blurred, pendant lights, greenery. Window light from cafe at 5000K natural. 50mm f/3.5 at 45 degrees — hand and food sharp, cafe recognizable but medium-soft.`,

  // Couple 3: The Messy Table Aesthetic
  `SCENE: Organized chaos — 4-6 dishes spread across table at various consumption stages. One untouched hero, others with bites taken, crumbs scattered, sauce smeared. Half-empty glass. Two pairs of hands visible suggesting sharing. Long wooden farmhouse table, raw textured surface. Deliberate crumbs, torn bread, scattered herbs. Golden hour window light at 3500-4500K warm, dappled through window plants. 35mm f/4.0 at 60-degree angle.`,

  // Couple 4: The Coffee Culture Hero
  `SCENE: Single latte art cup as absolute focal point at rule-of-thirds intersection. Latte art pattern (rosetta, tulip, heart) visible from slight overhead. Saucer beneath, small pastry on separate plate at 2 o'clock, 2-3 espresso beans scattered. Cafe counter or small round marble table, terrazzo surface. Cafe ambient + window light creating gentle highlight on foam and soft cup shadow. 50mm f/4.0 at 60-degree overhead.`,

  // Couple 5: The Color-Coordinated Spread
  `SCENE: 3-4 dishes selected for COLOR harmony — monochromatic or analogous palette (all-pink: smoothie bowl + berries + rose-gold spoon + pink flowers, OR all-green: matcha + avocado toast + kale). All props match the color story. Surface selected to complement — white marble for pastels, dark wood for warm foods. Diffused 5500K neutral daylight preserving curated palette. 35mm f/5.6 overhead flat-lay, edge-to-edge sharp.`,

  // Couple 6: The Street Food Moment
  `SCENE: Food held up toward camera — dripping taco, towering ice cream, loaded burger with sauce dripping. Handheld, standing in market or street. Urban background behind: food stall, neon signs, market crowds blurred but recognizable. Hand extending from below frame, branded wrapper visible. Late afternoon golden hour or neon/market string lights for colored bokeh. 35mm f/2.8 eye-level shooting slightly upward. Mixed color temperatures add chaotic energy.`
];

export const FOOD_MENU_SCENES: string[] = [
  // Couple 1: The Clean Isolation Standard
  `SCENE: Single dish CENTERED on pure white/light gray surface, filling 60-70% of frame with equal breathing room on all sides (critical for platform 1:1 thumbnail cropping). NO props, NO silverware, NO hands, NO text. Indirect natural daylight at 5500K from 10 o'clock with diffusion panel, fill bounce from opposite side at 2:1 ratio. 80mm f/8 at 45 degrees — maximum depth of field, every ingredient identifiable. Square or 5:4 crop.`,

  // Couple 2: The Menu Grid Standard
  `SCENE: Dish photographed to match existing menu series — IDENTICAL angle, IDENTICAL lighting, IDENTICAL background across all shots. Consistency over individual beauty. Neutral white surface, LOCKED 45-degree tripod position. Camera does not move between dishes. Strobe/continuous light at 5500K calibrated, custom white balance locked, exposure consistent within 1/3 stop. 80mm f/8 tethered shooting.`,

  // Couple 3: The Overhead Menu Card
  `SCENE: Dish shot directly overhead, centered, for flat presentations (pizza, bowl dishes, salads, sushi platters). White seamless paper beneath plate, entire dish circumference visible with uniform margin. Two large softboxes at equal distance creating completely even shadowless illumination at 5500K, CRI 95+. 50mm f/8 perpendicular, no perspective distortion. Background replaceable to pure RGB 255,255,255 in post.`,

  // Couple 4: The Appetite Eye-Level
  `SCENE: Tall items (burgers, stacked pancakes, layered sandwiches, towering desserts) at eye-level 0-10 degrees showing cross-section — burger cut in half revealing layers, cake slice showing interior. Strong side light from 3 o'clock for texture on buns, melted cheese, sauce drips. Backlight for translucent elements (lettuce, drink). Solid dark background behind. 100mm f/5.6, food fills 80%+ of frame. 1/200s to freeze drip or cheese pull.`,

  // Couple 5: The Contextual Lifestyle Menu
  `SCENE: Dish on table with minimal but recognizable restaurant context — enough to say 'eat here.' Food is clear hero (70% focus), environment provides reason to visit. Branded placemat, accompanying drink (upsell pairing), edge of second dish at frame border. Actual restaurant surface and environment: bar bottles, chalkboard, open kitchen blurred but recognizable. 50mm f/4.0, 45 degrees. Restaurant ambient + bounce reflector at 5000K.`,

  // Couple 6: The Ingredient Breakdown
  `SCENE: Finished dish at center with raw ingredients arranged around it in 'recipe deconstructed' layout — each ingredient identifiable and fresh. Small ramekins holding spices, cutting board with sliced ingredients. Clock arrangement around hero dish. Light wood or marble surface with clean spacing. Flat even overhead fill at 5500K, CRI 95+ for ingredient color accuracy. 35mm f/8 overhead, edge-to-edge sharp.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 📦 PRODUCTS CATEGORY
// ═══════════════════════════════════════════════════════════════════════════

export const PRODUCTS_ECOMMERCE_SCENES: string[] = [
  // Couple 1: The Amazon Primary Standard
  `SCENE: Product CENTERED on pure white background (RGB 255,255,255), filling 85% of frame. Most recognizable angle — front-facing for boxes, 3/4 turn for bottles, flat for textiles. Label clearly readable. ABSOLUTELY NO props, shadows, or context. Three-point lighting: key softbox from 45° above-left, fill from right, backlight to separate from white background. 5500K daylight balanced. 80mm f/8 square crop, minimum 2000px for zoom.`,

  // Couple 2: The Lifestyle Context Shot
  `SCENE: Product in use in natural environment — water bottle on gym bench, kitchen gadget on countertop mid-use, shoes on feet walking sidewalk. Product 40-50% of frame, environment provides the dream. Contextual props showing USE CASE — vegetables for cutting board, jogging scene for headphones. Real-world environment, not staged studio. Natural window light or golden hour preferred. 50mm f/4.0, rule-of-thirds, 1:1 or 4:3 aspect.`,

  // Couple 3: The Scale Reference
  `SCENE: Product next to universally understood size reference — human hand holding it, coin beside it, ruler visible, or product next to everyday object (pen, smartphone). Size relationship immediately clear. White or light neutral background, clean. Both product and reference on same focal plane. 50mm f/8 straight-on, even diffused lighting. Reduces returns by up to 22%.`,

  // Couple 4: The Detail/Texture Close-Up
  `SCENE: Extreme close-up of product detail — stitching on leather, weave pattern of fabric, brushed aluminum texture, clasp mechanism, logo embossing. Only 10-20% of product visible. Hard directional side light at 45 degrees maximizing texture relief — every fiber, every hole, every grain visible. 100mm macro f/8-f/11, RAW capture for maximum detail. No props, texture fills frame.`,

  // Couple 5: The Material Rendering Showcase
  `SCENE: Product positioned to demonstrate material properties — glass with backlight showing transparency on dark surface, metal with strip softbox creating smooth gradient reflection, fabric draped showing quality, wood with side light for grain relief. Neutral background contrasting the material. Material-specific lighting: glass=backlight+edge, metal=large softbox gradient, fabric=soft frontal, wood=raking side. 80mm f/8.`,

  // Couple 6: The Multi-Angle/Grouping
  `SCENE: All product variants or complete set shown together — all colors lined up in chromatic order, full kit contents in flat-lay grid, or multi-angle composite (3/4 front, side, back, detail in quadrant). White background, identical lighting across all elements. Each item at same exposure and color temperature. 50mm f/8, overhead for flat-lay or straight-on for lineup. Identical three-point setup per item.`
];

export const PRODUCTS_LUXURY_SCENES: string[] = [
  // Couple 1: The Marble Altar
  `SCENE: Single luxury item (watch, bag, perfume, jewelry) on Calacatta marble surface (white with gold/gray veining creating leading lines toward product). Product at rule-of-thirds intersection occupying only 30-40% of frame — negative space IS the luxury. One natural accent element maximum (single orchid petal, one perfect leaf). Single large softbox from above-left at 45°, warm 3200K accent from behind for precious metal edge. f/5.6, 30-degree angle.`,

  // Couple 2: The Velvet Noir
  `SCENE: Product on deep black or navy velvet in lower third of vertical composition, occupying only 25-30% of frame. Darkness above creates aspiration space. Velvet arranged with intentional sculptural folds. One focused spot from above-right (Fresnel/snooted strobe) creating pool of light around product, rest falls to darkness. For diamonds: additional fiber optic pin-light for fire/brilliance. 100mm f/4.0, 35-degree angle.`,

  // Couple 3: The Reflective Surface
  `SCENE: Product on polished black acrylic or obsidian creating visible REFLECTION beneath it. Very low angle (5-10 degrees nearly eye-level) maximizing reflection visibility creating monumental perspective. Dark-to-slightly-lighter gradient background. Two strip softboxes from left and right creating long narrow gradient reflections on surface AND product. Backlight from surface edge for gradient. Product and reflection both sharp. 100mm f/8.`,

  // Couple 4: The Craftsman's Bench
  `SCENE: Product shown alongside subtle evidence of creation — leather scraps next to finished bag, watchmaker's loupe beside timepiece, raw gemstones near finished jewelry. Aged wood workbench with patina. Artisan tools: awl, screwdriver, loupe, silk thread. Product is HERO, craft elements are supporting cast at frame edges in diagonal Z-pattern. Warm window light 4000K from side mimicking workshop. 85mm f/3.5, 45-degree angle.`,

  // Couple 5: The Negative Space Editorial
  `SCENE: Product extremely small in frame — only 15-20% of image area — positioned at one extreme edge or corner. Rest is pure empty monochrome space in expensive neutral (warm gray, pale blush, muted sage — NOT white, NOT black). No props whatsoever. Even flat diffused 5000K gallery lighting. Product razor-sharp since it's small in frame. High resolution mandatory. 100mm f/8, 2:3 or 4:5 vertical. Celine/Bottega quiet luxury aesthetic.`,

  // Couple 6: The Lifestyle Integration
  `SCENE: Product in impossibly beautiful real-world setting — watch on wrist resting on yacht railing, bag on Paris cafe table, sunglasses on marble bathroom counter next to cappuccino. Every prop is itself a luxury object. Real or styled luxury environment with architectural beauty. Natural golden hour or soft morning light 4000-4500K warm. Product and immediate setting sharp, wider environment at tasteful softness. 50mm f/2.8, candid effortless look. 4:5 Instagram-optimized.`
];

export const PRODUCTS_TECH_SCENES: string[] = [
  // Couple 1: The Dark Hero Shot
  `SCENE: Single device centered on matte black surface floating in seamless darkness — no visible horizon line. Slight 3/4 angle (15-20 degrees) showing face and edge material. Screen OFF or displaying complementary UI. Gradient lighting via large strip softbox from left creating smooth light-to-dark transition across surface (aluminum reads as smooth gradient, matte plastic as uniform). Edge kicker from behind-right for silhouette separation. 100mm f/8, eye-level. Apple paradigm.`,

  // Couple 2: The Screen-On Feature Showcase
  `SCENE: Device with screen active displaying specific feature at full brightness. Angled to minimize reflections while showing enough body for brand ID. Medium-dark background (dark gray, not pure black). TWO EXPOSURES composited: darker for screen content, brighter for device body. Screen glow becomes key light casting subtle color onto surface beneath. One soft fill on body from 45°. 80mm f/5.6 perpendicular to display (avoids moire).`,

  // Couple 3: The Material Detail Macro
  `SCENE: Extreme close-up of material/design detail — chamfered aluminum edge, camera module, mesh weave on headphones, smartwatch crown. Only 5-15% of device visible. Focused gradient light positioned to reveal material: brushed aluminum with light parallel to brushing direction, glass with backlight for edge refraction, matte surfaces with even diffusion. 100mm macro f/5.6-f/8, focus stacking for depth. MKBHD/Verge standard.`,

  // Couple 4: The Desk Setup / In-Use
  `SCENE: Device in natural habitat — laptop on clean minimalist desk, phone in hand with urban background, headphones on person with city behind. Product 50-60% visual weight. Minimal high-quality accessories: monitor arm, leather desk pad, small plant. Modern workspace or urban backdrop. Natural window light + device screen glow + warm 3500K desk lamp accent. 35mm f/2.8, natural user-perspective, slightly cinematic 16:9 or 2.39:1.`,

  // Couple 5: The Levitation/Exploded View
  `SCENE: Device appears to float (invisible support or post-composite) or in exploded view — components separated but aligned revealing internal architecture (motherboard, chip, camera module, battery). Solid dark background with subtle Apple-signature gradient. Multiple precisely positioned lights — each component needs its own lighting angle. 100mm f/11 straight-on, everything sharp. Composite photography: each element photographed separately.`,

  // Couple 6: The Ecosystem Array
  `SCENE: Multiple ecosystem devices (phone + watch + earbuds + laptop) in deliberate geometric composition — equal margins, aligned edges, visual flow from one to next. Coordinated screen content across devices. Dark gradient surface with subtle acrylic reflection. Single large gradient softbox from above-left for consistent light direction, individual accent lights per device. 50mm f/8, 30-degree elevated angle. 5500K neutral. Apple Keynote hero.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 🐾 PETS CATEGORY
// ═══════════════════════════════════════════════════════════════════════════

export const PETS_ADOPTION_SCENES: string[] = [
  // Couple 1: The Eye-Level Connection
  `SCENE: Pet at camera eye level — photographer on belly or knees. DIRECT eye contact with lens, head slightly tilted (noise/treat behind camera). Mouth relaxed, body posture relaxed not cowering. Colorful bandana or simple collar only. Clean simple background: solid bright blue, warm yellow, or green wall, flower bush, or clean grass. NEVER shelter cage bars or institutional walls. Natural daylight at 5000K. CRITICAL: strong catchlight in both eyes. 85mm f/2.8, moderate bokeh removing institutional context.`,

  // Couple 2: The Home Preview
  `SCENE: Pet in domestic setting — on couch, bed, rug by fireplace, or window seat looking outside. Comfortable, relaxed, 'at home already.' Cozy blanket, throw pillow, new pet toy. Warm home interior: cream, brown, soft blue tones. CLEAN and inviting. Window light from side at 3500-4500K golden warmth. 50mm f/3.5, slightly above eye-level (natural 'looking at pet on couch' perspective). Helps adopters VISUALIZE pet in their home.`,

  // Couple 3: The Outdoor Adventure
  `SCENE: Pet outdoors in park, trail, or beach — active, happy, healthy. Dog running toward camera, cat exploring garden. Ears up, tail up, engaged posture. Leash visible but not dominant, ball or stick in mouth. Green grass, wildflowers, blue sky. Low angle ground-level shooting slightly upward. Natural side/backlight for rim glow on fur at golden hour. 35mm f/4.0, 1/500s+ shutter to freeze motion. Continuous AF tracking eyes.`,

  // Couple 4: The Character Portrait
  `SCENE: Pet displaying unique personality — funny expression, head tilt, tongue-out moment, unusual pose. Extreme close-up on face: eyes to muzzle for dogs, full face for cats. Simple clean background not competing. Squeaky toy or treat above camera triggering expression (not visible). Bright soft window light or outdoor shade at 5000K. STRONG catchlight in both eyes creating soulful look. 85mm f/2.0, continuous shooting for peak expression.`,

  // Couple 5: The Calm Companion
  `SCENE: Pet lying down relaxed, soft eyes at camera. Chin on paws (dogs) or loaf position (cats). Soft bed or blanket beneath. CRITICAL: gentle human hand resting on pet's back — communicates 'this animal is SAFE to touch.' Indoor warm lighting, simple room corner, neutral tones. Floor-level perspective meeting pet where it rests. Soft diffused window light at 4500K warm, very low contrast. 85mm f/2.8 horizontal composition.`,

  // Couple 6: The True Coat / Health Showcase
  `SCENE: Full-body side profile showing complete physique, coat condition, and size. Standing or sitting with good posture — honest representation. Size reference if possible: standard dog bed, doorway, person's legs at frame edge. Neutral gray or green grass background. Even 5500K daylight, CRI 95+ for accurate coat color — no warm/cool filters misrepresenting color. 50mm f/5.6 eye-level, full-body sharp. True color rendition.`
];

export const PETS_SOCIAL_SCENES: string[] = [
  // Couple 1: The Instagram Pet Portrait
  `SCENE: Close-up portrait — direct eye contact with engaging expression (head tilt, curious eyes, tongue out). Face and chest visible. ONE themed accessory: bandana, bowtie, flower crown (no full costumes). Aesthetic home setting: monstera plant, velvet sofa, textured throw, or golden hour park/flower field. Natural window light or golden hour with rim light on fur edges creating 'glowing halo' effect. Ring light catchlight preferred for pet influencer sparkle. 85mm f/4, pet sharp with environmental context visible (BOKEH RARE — background present).`,

  // Couple 2: The Action/Adventure Shot
  `SCENE: Pet mid-action — running through field, leaping off dock, catching frisbee, splashing water. Ears flying, fur in motion, pure joy. Pet in lower third, environment (sky, field, water) fills upper two-thirds. Low ground-level angle shooting upward making pet heroic. Natural golden hour backlight creating hero glow edge on fur. 35mm or 50mm f/4, 1/1000s+ shutter freeze. Burst mode maximum fps. Chris Burkard adventure style applied to pets.`,

  // Couple 3: The Scale/Perspective Play
  `SCENE: Forced perspective or natural scale play — tiny puppy in giant mug, cat appearing enormous against miniature model, puppy dwarfed by giant pumpkin. The size contrast creates humor or wonder. Oversized or undersized props relative to pet. Clean simple background: studio white/gray or solid color so comedy reads clearly. Even bright studio lighting at 5500K, no harsh shadows revealing perspective trick. 35mm f/4.0 to maintain scale illusion.`,

  // Couple 4: The Seasonal/Holiday Theme
  `SCENE: Pet with seasonal elements — pumpkin patch autumn, Christmas lights winter, flower crown spring, beach accessories summer. Colors coordinated to season: orange/brown fall, red/green winter, pastels spring, tropical summer. Themed environment: porch with pumpkins, decorated tree, flower garden, beach. Seasonal costume element (bandana, hat, lei). Available seasonal light supplemented as needed, fairy lights for warm ambient glow. 50mm f/4, slight 30-degree overhead. Pet and seasonal context both visible.`,

  // Couple 5: The Pet + Human Bond
  `SCENE: Pet and owner together — pet being held, nose-to-nose, on person's lap, or matching outfits. The RELATIONSHIP is the subject. Both faces visible, both making eye contact with camera OR with each other. Matching accessories or coordinated colors. Aesthetic location flattering both: urban wall, park bench, cafe. Natural window or golden hour light at 4000-4500K warm. Dual catchlights in BOTH subjects' eyes. 50mm f/4, both in focal plane. Environment contextual.`,

  // Couple 6: The Before/After Transformation
  `SCENE: Pet in transformation context — messy after walk / clean after bath, sleeping vs zooming, Monday vs Friday expression. Two states of same pet for carousel or side-by-side. Props supporting narrative: towel for bath, leash for adventure, bed for sleep. CONSISTENT background between both states — same location, same surface, SAME camera settings. Only the pet's state changes. 50mm f/4. Consistency essential for comparison.`
];

export const PETS_PROFESSIONAL_SCENES: string[] = [
  // Couple 1: The Stack (Show Stance) Portrait
  `SCENE: Dog in stacked show pose — all four feet in breed-correct position, head up alert, tail in breed-standard position. Handler positioned. Bait (treat/toy) held ABOVE camera for alert expression and correct head carriage. Solid medium gray backdrop (AKC standard) or outdoor green grass. Two large softboxes from 45° left and right for EVEN illumination — no shadows masking structural details. CRI 95+. 85mm f/5.6 at dog's SHOULDER HEIGHT, PERFECTLY perpendicular side profile.`,

  // Couple 2: The Head Study
  `SCENE: Frontal or 3/4 head portrait showing breed-specific skull shape, muzzle proportion, eye shape/color, ear set, jaw structure. Head fills 80%+ of frame, expression alert. Bait at camera level for correct head carriage. Solid medium gray background, no texture. Main light from 45° above-left with subtle skull modeling, fill from right at 2:1 ratio. Catchlight in both eyes, accurate eye COLOR. 100mm f/4.0 at dog's eye level, tight crop chest to skull.`,

  // Couple 3: The Movement/Gait Shot
  `SCENE: Dog trotting in profile — captured at moment of maximum extension (front reaching, rear driving). Parallel to camera. Handler in ring attire visible but not dominant. Show ring with solid backdrop. 1/500s minimum shutter to freeze motion. Available show ring lighting + external flash with diffuser if permitted at 5500K. 135mm f/5.6 at dog's midline height parallel to movement. Pre-focus on passing spot. AKC/FCI movement evaluation standard.`,

  // Couple 4: The Win Shot
  `SCENE: Dog stacked with handler and judge beside ribbon/rosette/trophy. Official documentation: show number armband, event signage visible. Full-body framing including handler kneeling, judge standing, dog in show stack, and signage. Portable strobe kit: two front lights at 45° with white backdrop at 5500K even illumination. 50mm f/5.6, slightly elevated (photographer standing). Standardized format for breed magazines and archives.`,

  // Couple 5: The Coat/Grooming Showcase
  `SCENE: Dog groomed to breed-standard perfection showing coat quality — length, texture, color, grooming precision. Long coats in full display, wire coats showing hand-stripped texture, smooth coats emphasizing muscle and sheen. Contrasting backdrop (dark for light coats, light for dark coats) for maximum evaluation contrast. Diffused main light with side light at 30° for shadow in coat folds, backlight for rim/edge showing outline. 85mm f/5.6, 3/4 angle.`,

  // Couple 6: The Breed Type Environmental
  `SCENE: Dog in environment reflecting breed PURPOSE — retriever in water, herding dog in field with sheep visible, sighthound in open landscape, terrier at den entrance. Dog displays breed-appropriate behavior in intended environment. Water for water dogs, fields for herding, mountains for mountain breeds. Natural outdoor golden hour light for warm heroic rendering, backlight for fur rim glow. 50mm f/4.0 at eye level or slightly below, environmental context SHARP.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 🏛️ ARCHITECTURE CATEGORY
// ═══════════════════════════════════════════════════════════════════════════

export const ARCHITECTURE_REALESTATE_SCENES: string[] = [
  // Couple 1: The Hero Living Room
  `SCENE: Living room from most flattering corner — entry point looking toward largest window. TWO-WALL composition (two converging walls creating depth). Staged furniture showing function and scale. All lamps on, TVs off, window treatments open. Hardwood floor visible, ceiling showing height. Camera at 48-inch standard height, PERFECTLY level, verticals PARALLEL. 16mm f/8, 5-exposure HDR bracket. Every surface visible and bright.`,

  // Couple 2: The Kitchen Feature
  `SCENE: Kitchen from one end looking toward other creating depth. Island in foreground, countertops CLEAR (max 3 items: fruit bowl, herb plant, clean towel). Under-cabinet lighting on, backsplash visible, all cabinet doors closed, stainless appliances prominent. Camera at counter height 36 inches emphasizing countertop expanse. 16mm f/8, two-wall composition, HDR bracket for window. All lights on: overhead, under-cabinet, pendant, recessed.`,

  // Couple 3: The Window Pull / Inside-Out
  `SCENE: Interior room with prominent window showing attractive exterior view — both interior details AND exterior view visible and properly exposed. Interior furniture directing eye toward window. Window as picture-within-picture. Glass spotless. Interior lights on, NO flash (reflects in glass). 24mm f/8, 7+ exposure HDR brackets from -3EV to +3EV. Shoot when exterior moderate (golden hour or overcast). Natural-looking tone mapping, NOT the HDR effect.`,

  // Couple 4: The Twilight Exterior
  `SCENE: Property exterior at blue hour (civil twilight, sun 4-6° below horizon). ALL interior lights on (warm glow from every window). Exterior landscape lighting on. Sky deep blue, not black. Manicured landscaping, clean driveway, porch light on, garage doors closed. LOW 3-4 foot camera angle making house grander. 24mm f/8, 5-7 exposure blue hour bracket with 2-8 second exposures. Warm interior vs cool blue sky creates maximum 'inviting home' emotion.`,

  // Couple 5: The Bathroom Showcase
  `SCENE: Bathroom from doorway looking in — vanity with mirror showing REFLECTION of opposite wall (doubles perceived size). All surfaces immaculate, towels folded, toilet lid down, shower open showing interior. Hotel staging: rolled white towels, orchid, matching accessories. NO personal items. All lights on: vanity, recessed, shower. WARM 4000K spa-like color temp. 16mm f/8 at vanity height 36 inches, HDR for shower area.`,

  // Couple 6: The Drone/Elevated Exterior
  `SCENE: Property from 25-50 feet elevation showing lot, yard, neighborhood context. Home centered with lot boundaries implied. Pool clean, outdoor furniture arranged, lawn manicured. 60-75 degree downward angle (NOT straight down — angled to show facades). Mid-morning 9-10AM for soft revealing shadows. Drone 24mm equivalent f/2.8-f/4, RAW capture, HDR bracket if supported. Shows context ground-level cannot: lot size, amenity proximity, outdoor layout.`
];

export const ARCHITECTURE_LUXURY_SCENES: string[] = [
  // Couple 1: The Twilight Jewel Box
  `SCENE: Full property exterior at blue hour — all interior lights ablaze, architecture creating geometric roofline/glass/cantilever interplay. Warm interior glow against deep blue sky for maximum drama. Infinity pool reflecting twilight. Interior vignettes visible through floor-to-ceiling windows. Landscape uplighting on trees and features, water features lit. Professional lighting coordination: 3000K warm interior vs 5000K cool exterior accents. 24mm f/8, panoramic HDR composite at 4-5 feet height. Architectural Digest standard.`,

  // Couple 2: The Material Worship Interior
  `SCENE: Interior making MATERIALS the hero — marble waterfall island, bookmatched stone wall, floating wood staircase, polished concrete reflecting skylight. Camera position maximizing material visual impact. Material intersections featured (marble meets wood, glass meets steel). Natural light as primary (architect designed for it) supplemented with concealed bounce strobes. Side light for marble veining, warm light for wood grain, controlled reflections for polished surfaces. 24mm f/8, tilt-shift for zero-distortion.`,

  // Couple 3: The Lifestyle in Space
  `SCENE: Person (or couple) in space performing aspirational activity — reading in window nook, cooking in chef's kitchen, lounging on terrace with panoramic view. SPACE is hero (70% weight), person provides scale and story (30%). Lifestyle props: wine glass, open book, cashmere throw. Person dressed aspirationally casual. Most spectacular room — the one with the view. Natural light, person near window, subtle fill from surfaces. 24mm f/4.0, warm 4500K. Person small relative to space.`,

  // Couple 4: The Infinity Vista
  `SCENE: Interior-to-exterior transition — shooting from inside outward through massive glass walls capturing both interior architecture AND panoramic view beyond. Architecture FRAMES the view. Interior furniture directing eye toward view. Glass spotless. No flash (reflects). Interior floor transitioning to terrace for visual continuity. 16-24mm f/8, 7+ exposure HDR. Shoot at golden hour or overcast to reduce dynamic range. View is the property's primary value driver.`,

  // Couple 5: The Architectural Detail
  `SCENE: Close-up of exceptional detail — sculptural staircase from below, coffered ceiling pattern, custom door handle, water feature cascade. Detail shown at scale revealing craftsmanship invisible in wide shots. Natural or supplemented light maximizing dimensionality: side light for 3D details, raking light for surface patterns, backlight for translucent materials (alabaster, onyx). 50-85mm f/4.0-f/5.6, angle maximizing geometric or material beauty.`,

  // Couple 6: The Aerial/Context Shot
  `SCENE: Drone/elevated view showing property in context — estate on bluff, villa overlooking vineyard, penthouse atop tower. Property's relationship to SITE is the story. Full estate visible: coastline, gardens, pool, guest house. Natural beauty + architectural beauty. Drone 24mm f/4.0, 30-45 degree angle (NOT straight down) showing facades and heights. Golden hour for sculptural shadows or blue hour for jewel-in-landscape effect if interior lights on.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 🏔️ NATURE / LANDSCAPE CATEGORY (NEW)
// ═══════════════════════════════════════════════════════════════════════════

export const NATURE_LANDSCAPE_SCENES: string[] = [
  // Couple 1: The Golden Hour Grand Landscape
  `SCENE: Expansive vista with THREE-LAYER composition — strong foreground interest (wildflowers, rocks, stream), compelling middle ground (forest line, hills, lake), dramatic background (mountains, cloud formations, sunset sky). Horizon at upper or lower third depending on which is more dramatic. Golden hour light (3200-4000K) raking from low angle creating long shadows revealing texture. Graduated ND filter for sky. 24mm f/11, hyperfocal distance focus (1/3 into scene). EVERYTHING sharp foreground to infinity.`,

  // Couple 2: The Tiny Human in Vast Nature
  `SCENE: Expansive landscape with small human figure (5-10% of frame) at rule-of-thirds intersection — standing on cliff edge, walking ridgeline, kayaking vast lake. Person provides SCALE making landscape enormous. RED jacket/clothing pops against green/blue/gray. Person recognizable but anonymous (silhouette or too small for features). Backlight or side-backlight for rim-lit silhouette. Landscape lit by golden/blue hour. 24-35mm f/8, low angle. Chris Burkard / National Geographic adventure standard.`,

  // Couple 3: The Weather Drama
  `SCENE: Landscape dominated by WEATHER — storm clouds advancing over prairie, lightning over desert, fog through valley, rainbow after rain. Sky occupies 60-70% of frame, land is stage for weather's performance. Lone tree, barn, or road as compositional anchor. Open landscape with unobstructed horizon. For lightning: 10-30s exposure at f/11 ISO 100. For storm clouds: 1/125s freezing texture OR 1-4 min ND for ethereal movement. Storm light (golden break before/after storm) is most dramatic natural light.`,

  // Couple 4: The Leading Line Perspective
  `SCENE: Strong leading line from foreground deep into scene — winding road, river, fence line, trail, shoreline curve. Line draws eye from bottom toward vanishing point or destination (distant mountain, lighthouse, sunset). Very LOW camera position (12-18 inches from ground) EXAGGERATING foreground element and stretching the line. Side light from golden hour creating shadow along line adding 3D depth. 24mm f/11, wide angle creates natural diagonals guiding eye without distorting.`,

  // Couple 5: The Intimate Landscape
  `SCENE: Small section of natural world — waterfall detail, autumn leaves patch, morning dew on spider web, ice formations, tree bark texture. NOT grand vista but nature DETAIL. Abstract or semi-abstract focusing on pattern, texture, color. Overcast IDEAL — diffused light preserving subtle color and texture. Or backlight through translucent subjects (leaves, water drops, ice). Tighter 50-100mm f/5.6-f/8. For water: 0.5-2s silk effect. For frost/dew: macro at f/8+.`,

  // Couple 6: The Blue Hour Reflection
  `SCENE: Landscape reflected in still water — lake, calm river, tide pool, puddle after rain. Reflection creates natural symmetry with horizon dividing real and reflected. Reflection slightly darker/softer (natural physics). Foreground anchor: dock, canoe, rocks at water's edge. Dawn ideal for still water (wind picks up after sunrise). Blue hour providing rich blue/pink doubled in reflection. 24mm f/11, 2-8s for slight smoothing or 30s+ ND for mirror effect. Horizon at EXACT center for symmetry.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 🐾 PETS — MEMORIAL & CALENDAR (v16.1)
// ═══════════════════════════════════════════════════════════════════════════

export const PETS_MEMORIAL_SCENES: string[] = [
  // Couple 1: The Peaceful Rest
  `SCENE: Pet in serene resting pose — chin on paws, eyes soft or gently closed. Favorite blanket or bed. Warm golden light from side window at 3500K golden hour. Atmosphere of peace and contentment. Clean simple background: cozy corner, garden, sunlit porch. Every coat marking and unique feature preserved with care. 85mm f/5.6 at pet level, full body visible. Warm amber and cream tones.`,

  // Couple 2: The Favorite Spot
  `SCENE: Pet in their beloved location — the window seat, the garden patch, the couch corner. The place that defined their daily ritual. Environmental storytelling through familiar objects. Warm afternoon light filtering through, dust motes visible. Nostalgic but not dark — celebratory warmth. 50mm f/5.6, environmental context important. 4000K warm palette.`,

  // Couple 3: The Golden Portrait
  `SCENE: Classic portrait — alert, bright eyes, characteristic expression. The face the owner remembers. Catchlight strong in both eyes. Rim light creating gentle halo on fur. Background simple and warm — not competing. This is the portrait for the mantelpiece. 85mm f/4, face sharp with soft warm background. Golden hour warmth throughout.`,

  // Couple 4: The Companion Bond
  `SCENE: Pet with owner's hand resting gently — the touch that defined the relationship. Hand on back, chin scratch, paw hold. Intimate close-up showing both pet detail and human connection. Warm domestic interior or garden. Soft window light at 4500K. Emotional without being manipulative — pure love documented. 50mm f/5.6, both hand and pet face in focus.`,

  // Couple 5: The Nature Walk
  `SCENE: Pet on their favorite walk route — trail, beach, park path. Moving or paused, looking back at camera. The journey they took together daily. Landscape context: trees, path, sky. Golden hour side light for heroic rendering. Environmental portrait — pet in their element. 35mm f/5.6, pet and landscape both sharp. Warm adventurous mood.`,

  // Couple 6: The Dignified Elder
  `SCENE: Senior pet with dignity — grey muzzle, wise eyes, calm posture. The beauty of age honored. Close-up showing every silver hair, every weathered feature. Soft diffused light — no harsh contrasts. Background minimal and warm. Portrait lens rendering facial character. 85mm f/4, face detail sharp. Respectful, dignified, tender.`
];

export const PETS_CALENDAR_SCENES: string[] = [
  // Couple 1: Spring Garden
  `SCENE: Pet among spring flowers — cherry blossoms, tulips, daffodils. Pastel color palette: lavender, rose, mint, soft yellow. Morning dew atmosphere, fresh new growth. Pet alert and bright-eyed. Outdoor garden setting. Soft overcast morning light at 5500K preserving delicate pastel colors. 50mm f/5.6. Space above or beside for calendar date overlay.`,

  // Couple 2: Summer Adventure
  `SCENE: Pet in summer activity — splashing water, running beach, cooling under tree shade. Vivid saturated palette: deep blue sky, bright green grass, golden sand. Peak summer energy. High-key natural light. Pet dynamic and joyful. 35mm f/5.6, action captured. Warm high-energy 5500K+ daylight. Calendar-landscape format.`,

  // Couple 3: Autumn Warmth
  `SCENE: Pet in autumn setting — pile of golden leaves, pumpkin patch, rustic porch with harvest decorations. Warm palette: amber, rust, gold, burgundy, mahogany. Low golden sun creating warm amber atmosphere. Pet comfortable in seasonal context. 50mm f/5.6, pet and autumn context both sharp. Rich warm 3500-4000K light.`,

  // Couple 4: Winter Magic
  `SCENE: Pet in winter wonderland — light snow, frost-tipped landscape, cozy indoor with winter window view. Cool palette: blue-white snow, warm amber indoor highlights. Contrast of cold outside and warm companion. Pet cozy: blanket, fire glow, or playful in fresh snow. 50mm f/5.6. Cool-warm color temperature contrast 3000-6500K mix.`,

  // Couple 5: Holiday Theme
  `SCENE: Pet with holiday decorations — tasteful seasonal accessories (santa bandana, spring wreath collar, harvest bowtie). Themed backdrop matching celebration. Props natural and non-stressful. Pet comfortable and engaged. Festive but dignified — NOT silly costumes. Warm ambient lighting enhanced by seasonal lights. 50mm f/5.6. Commercial calendar quality.`,

  // Couple 6: Timeless Portrait
  `SCENE: Clean seasonal-neutral portrait for months without strong seasonal identity. Pet in classic pose against complementary colored backdrop. Versatile composition working for any month. Professional studio or clean outdoor setting. Even 5000K daylight. Breed features highlighted. 85mm f/5.6 sharp, centered with ample negative space for date overlay.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 🏞️ NATURE — TRAVEL & SEASONAL (v16.1)
// ═══════════════════════════════════════════════════════════════════════════

export const NATURE_TRAVEL_SCENES: string[] = [
  // Couple 1: The Iconic Viewpoint
  `SCENE: Famous or dramatic viewpoint — cliff edge, mountain overlook, coastal promontory. Three-layer composition: foreground rocks/railing, middle ground landscape, distant horizon. Scale-giving element at edge (backpack, trail marker). Golden hour light raking across landscape. 24mm f/11 hyperfocal. Travel magazine hero image. 16:9 landscape format.`,

  // Couple 2: The Path Forward
  `SCENE: Leading line pulling viewer into adventure — winding trail, road through landscape, river curving into distance. Journey metaphor. Very low camera position (12-18 inches) exaggerating foreground path. Side light creating shadow along path for 3D depth. Natural vegetation framing edges. 24mm f/8, wide angle stretching path dramatically.`,

  // Couple 3: The Local Detail
  `SCENE: Cultural or natural micro-detail — hand-painted sign, local flora close-up, textured ancient surface, market produce arrangement. The details that define a place. Tight composition 50-100mm. Contextual background visible but secondary. Material texture at maximum detail. Natural available light. f/5.6-f/8 for detail with context.`,

  // Couple 4: The Golden Hour Destination
  `SCENE: Destination landmark bathed in golden hour light. Warm 3200-4000K raking light creating long shadows and texture. Tourists absent or minimal. Clean composition of place without people clutter. Atmospheric perspective between depth layers. Architecture or nature as hero. 35mm f/8-f/11 sharp throughout.`,

  // Couple 5: The Blue Hour Mood
  `SCENE: Destination at blue hour — deep blue sky, first lights appearing, transition moment. Reflections in water or wet surfaces. Long exposure feel (2-8s) for smooth water or light trails. Moody contemplative atmosphere. Rich blue-purple palette with warm artificial light accents. 24mm f/8, tripod-stable composition. Editorial travel mood.`,

  // Couple 6: The Aerial Perspective
  `SCENE: Elevated or aerial view revealing landscape patterns — terraced fields, coastline curve, river delta, forest canopy, city grid. Patterns invisible from ground level. Abstract-meets-documentary. Strong graphic composition with repeating elements. Even daylight at 5000-5500K. 24-35mm f/8. Travel photography meets fine art.`
];

export const NATURE_SEASONAL_SCENES: string[] = [
  // Couple 1: Peak Autumn Color
  `SCENE: Forest or valley at peak autumn color — full spectrum from green through yellow, orange, red, burgundy. Canopy seen from below (worm's eye) or from overlook (grand vista). Individual leaf detail visible in foreground, color tapestry in middle ground, misty mountains in background. Low golden sun backlighting translucent leaves. 24mm f/11 hyperfocal. Warm 3500K raking light.`,

  // Couple 2: First Snow
  `SCENE: Landscape where first snow meets remaining autumn/late vegetation — white covering over colored leaves, snow-dusted evergreens, frozen stream edges. Transition moment between seasons. Cool blue-white snow shadows, warm amber where sun touches. Footprints or animal tracks for scale. 35mm f/8-f/11. Crisp cold atmosphere, high contrast between warm and cool.`,

  // Couple 3: Spring Awakening
  `SCENE: Landscape showing new growth emergence — cherry/apple blossoms, wildflower meadow, fresh green shoots against brown earth. Renewal and hope. Soft overcast morning light preserving delicate pastel colors (no harsh shadows crushing petals). Dew or light rain for freshness. Macro foreground element (single bloom) with landscape behind. 35mm f/8. Fresh 5500K neutral light.`,

  // Couple 4: Summer Storm
  `SCENE: Dramatic summer weather event — thunderhead building over plains, lightning over desert, rainbow after rain, storm front approaching. Weather as protagonist. Landscape as stage. Dramatic contrast between dark storm and lit foreground (storm break lighting). 24mm f/11 for cloud-to-ground sharpness. Dynamic tension composition. Nature's power respected and documented.`,

  // Couple 5: Fog and Mist
  `SCENE: Landscape in atmospheric condition — valley fog, coastal mist, morning haze through trees. Layers of visibility: sharp foreground, soft mid-ground, vanishing background. Trees or structures emerging from mist as compositional anchors. Ethereal mood. Muted palette with occasional color accent. 50mm f/8 for selective depth layers. Dawn or dusk for atmospheric light.`,

  // Couple 6: Night Sky
  `SCENE: Landscape under astronomical sky — Milky Way arch, star trails, aurora borealis. Landscape silhouette or lit by moonlight anchoring bottom third. Sky fills upper 60-70%. No light pollution visible. 14-24mm f/2.8, 15-25s for stars (500 rule). Clean noise reduction preserving star detail. Astro-landscape composition: horizon elements create terrestrial context for cosmic drama.`
];

// ═══════════════════════════════════════════════════════════════════════════
// 🚫 ANTI-PATTERNS BY CATEGORY
// ═══════════════════════════════════════════════════════════════════════════

export const SCENE_ANTI_PATTERNS: Record<string, string[]> = {
  FOOD_RESTAURANT: [
    'NEVER use front/on-camera flash — kills food texture',
    'NEVER over-saturate reds — makes meat look raw/uncooked',
    'NEVER use blue/cool lighting — suppresses appetite',
    'NEVER include price tags, menus, or visible branding'
  ],
  FOOD_SOCIAL: [
    'NEVER use harsh direct flash',
    'NEVER over-edit with excessive HDR or saturation — 2025 trend is natural',
    'NEVER use portrait-mode phone blur on food — unnatural halo artifacts on edges',
    'NEVER shoot in fluorescent lighting without correction — green cast kills appetite'
  ],
  FOOD_MENU: [
    'NEVER include hands, faces, text overlays, or watermarks — platform rejection',
    'NEVER make food look drastically different from reality — legal risk',
    'NEVER crop the dish edge — the WHOLE item must be visible',
    'NEVER mix photography styles within a single menu — inconsistency = unprofessional'
  ],
  PRODUCTS_ECOMMERCE: [
    'NEVER use colored backgrounds for primary marketplace images — rejection',
    'NEVER add text, badges, or promotional overlays — platform violation',
    'NEVER use shallow depth of field for primary shots — customer must see everything',
    'NEVER photograph at angles that hide defects or misrepresent dimensions'
  ],
  PRODUCTS_LUXURY: [
    'NEVER use cheap-looking surfaces — plastic/laminate photograph as cheap',
    'NEVER over-light luxury products — shadow and mystery are ESSENTIAL to desire',
    'NEVER show price or promotional text — luxury invites, it does not sell',
    'NEVER photograph luxury from above — power angle is LOW (looking up)'
  ],
  PRODUCTS_TECH: [
    'NEVER use warm yellow lighting — reads as outdated/nostalgic, not cutting-edge',
    'NEVER show fingerprints, dust, or smudges on screens or metal',
    'NEVER use white backgrounds for tech hero shots — that is e-commerce',
    'NEVER photograph screens with visible moire patterns — always perpendicular to display'
  ],
  PETS_ADOPTION: [
    'NEVER photograph with cage bars, chain-link, or concrete visible — institutional = sad',
    'NEVER use flash — startles animals, creates red-eye, removes catchlight',
    'NEVER shoot from standing height looking down — makes pets small/vulnerable/submissive',
    'NEVER photograph animals that are clearly stressed, cowering, or fearful'
  ],
  PETS_SOCIAL: [
    'NEVER use flash with animals — stress response',
    'NEVER force pet into uncomfortable pose/costume',
    'NEVER use portrait-mode phone bokeh — artifact halos on fur especially ears',
    'NEVER shoot from standing height straight down — surveillance camera angle'
  ],
  PETS_PROFESSIONAL: [
    'NEVER use creative angles — these are EVALUATIVE photographs, not art',
    'NEVER allow shadows to obscure structural details (topline, angulation)',
    'NEVER use colored backgrounds that alter perceived coat color',
    'NEVER photograph from above — foreshortens body, hides leg structure'
  ],
  ARCHITECTURE_REALESTATE: [
    'NEVER use fisheye or extreme wide below 14mm — distorts rooms, misleads buyers',
    'NEVER photograph cluttered, dirty, or unmaintained spaces',
    'NEVER shoot vertical lines that converge — walls leaning inward = amateur',
    'NEVER blow out windows to pure white — the view matters'
  ],
  ARCHITECTURE_LUXURY: [
    'NEVER use HDR-effect with halos/over-saturation — kills luxury credibility',
    'NEVER use flash creating visible reflections in glass, marble, or polished surfaces',
    'NEVER converge verticals — luxury architecture demands geometric precision',
    'NEVER shoot in harsh midday sun — flat, shadowless, unflattering'
  ],
  NATURE_LANDSCAPE: [
    'NEVER shoot landscapes at midday clear conditions — flat, shadowless, boring',
    'NEVER use telephoto compression eliminating foreground-to-background depth',
    'NEVER over-saturate skies or boost clarity to the point of halos',
    'NEVER use shallow depth of field — the environment IS the subject'
  ],
  PETS_MEMORIAL: [
    'NEVER use cold or blue-toned lighting — memorial requires warmth',
    'NEVER use dramatic shadows or high contrast — peace and serenity only',
    'NEVER alter breed markings or unique features — these are what owners remember',
    'NEVER use dark or somber backgrounds — celebratory of life, not mourning'
  ],
  PETS_CALENDAR: [
    'NEVER force uncomfortable costumes or poses — pet comfort is visible',
    'NEVER use flash — natural or continuous lighting only',
    'NEVER crop too tight — calendar needs space for date overlay',
    'NEVER mix seasons in one shot — each image must be seasonally coherent'
  ],
  NATURE_TRAVEL: [
    'NEVER over-saturate — travel photography should inspire trust, not suspicion',
    'NEVER use shallow depth of field — the destination IS the subject',
    'NEVER include obviously photoshopped elements — authenticity is travel currency',
    'NEVER shoot midday flat light unless desert/architectural context demands it'
  ],
  NATURE_SEASONAL: [
    'NEVER inject artificial weather (fake snow, fake rain) — enhance what exists',
    'NEVER over-saturate autumn colors to the point of fluorescence',
    'NEVER use shallow depth of field — seasonal landscape requires full sharpness',
    'NEVER mix seasonal cues (autumn leaves + spring flowers) in same composition'
  ]
};

// ═══════════════════════════════════════════════════════════════════════════
// 📐 BOKEH POLICY — Controls depth-of-field decisions per category
// ═══════════════════════════════════════════════════════════════════════════

export const BOKEH_POLICIES: Record<string, {
  default_sharp: boolean;
  min_fstop: string;
  exception_note: string;
}> = {
  FOOD_RESTAURANT: { default_sharp: false, min_fstop: 'f/2.8-f/4', exception_note: 'Selective bokeh for dining context atmosphere' },
  FOOD_SOCIAL: { default_sharp: false, min_fstop: 'f/3.5-f/5.6', exception_note: 'Moderate bokeh for venue/lifestyle context' },
  FOOD_MENU: { default_sharp: true, min_fstop: 'f/8', exception_note: 'Sharp throughout for ordering clarity' },
  PRODUCTS_ECOMMERCE: { default_sharp: true, min_fstop: 'f/8', exception_note: 'No bokeh for primary shots, f/4 for lifestyle only' },
  PRODUCTS_LUXURY: { default_sharp: false, min_fstop: 'f/4-f/8', exception_note: 'Controlled bokeh for desire and mystery' },
  PRODUCTS_TECH: { default_sharp: true, min_fstop: 'f/5.6-f/11', exception_note: 'Sharp for precision, f/2.8 for lifestyle only' },
  PETS_ADOPTION: { default_sharp: false, min_fstop: 'f/2.8-f/3.5', exception_note: 'YES bokeh — must remove institutional background (EXCEPTION to BOKEH RARE rule)' },
  PETS_SOCIAL: { default_sharp: true, min_fstop: 'f/4-f/5.6', exception_note: 'v16.0: SHARP by default — BOKEH RARE rule. Pet AND environment both visible.' },
  PETS_PROFESSIONAL: { default_sharp: true, min_fstop: 'f/5.6', exception_note: 'v16.0: SHARP — breeder/conformation needs full body detail visible' },
  ARCHITECTURE_REALESTATE: { default_sharp: true, min_fstop: 'f/8', exception_note: 'ABSOLUTELY NO bokeh — every surface IS the product' },
  ARCHITECTURE_LUXURY: { default_sharp: true, min_fstop: 'f/8', exception_note: 'Almost never — materials and space must be sharp' },
  NATURE_LANDSCAPE: { default_sharp: true, min_fstop: 'f/8-f/11', exception_note: 'ABSOLUTELY NO bokeh — foreground to infinity sharp' },
  PETS_MEMORIAL: { default_sharp: true, min_fstop: 'f/4-f/5.6', exception_note: 'Moderate depth — pet sharp, background present but soft and peaceful' },
  PETS_CALENDAR: { default_sharp: true, min_fstop: 'f/5.6', exception_note: 'Pet AND seasonal context both sharp — environment is part of the story' },
  NATURE_TRAVEL: { default_sharp: true, min_fstop: 'f/8-f/11', exception_note: 'ABSOLUTELY NO bokeh — destination landscape must be sharp throughout' },
  NATURE_SEASONAL: { default_sharp: true, min_fstop: 'f/8-f/11', exception_note: 'ABSOLUTELY NO bokeh — seasonal landscape foreground to infinity sharp' }
};

// ═══════════════════════════════════════════════════════════════════════════
// 🔌 INTEGRATION FUNCTION — getSceneDirective()
// ═══════════════════════════════════════════════════════════════════════════

const SCENE_MAP: Record<string, string[]> = {
  'FOOD.RESTAURANT': FOOD_RESTAURANT_SCENES,
  'FOOD.SOCIAL': FOOD_SOCIAL_SCENES,
  'FOOD.MENU': FOOD_MENU_SCENES,
  'PRODUCTS.ECOMMERCE': PRODUCTS_ECOMMERCE_SCENES,
  'PRODUCTS.LUXURY': PRODUCTS_LUXURY_SCENES,
  'PRODUCTS.TECH': PRODUCTS_TECH_SCENES,
  'PETS.ADOPTION': PETS_ADOPTION_SCENES,
  'PETS.SOCIAL': PETS_SOCIAL_SCENES,
  'PETS.PROFESSIONAL': PETS_PROFESSIONAL_SCENES,
  'ARCHITECTURE.REALESTATE': ARCHITECTURE_REALESTATE_SCENES,
  'ARCHITECTURE.LUXURY': ARCHITECTURE_LUXURY_SCENES,
  'NATURE.LANDSCAPE': NATURE_LANDSCAPE_SCENES,
  'PETS.MEMORIAL': PETS_MEMORIAL_SCENES,
  'PETS.CALENDAR': PETS_CALENDAR_SCENES,
  'NATURE.TRAVEL': NATURE_TRAVEL_SCENES,
  'NATURE.SEASONAL': NATURE_SEASONAL_SCENES,
};

/**
 * 🎯 Get a random scene directive for a given category + derivative.
 * Returns undefined for portrait/couple categories (they use pose systems instead).
 */
export function getSceneDirective(
  category: string,
  derivative: string,
  variantIndex?: number
): { scene: string; antiPatterns: string[]; bokehPolicy: string } | undefined {
  const cat = (category || '').toUpperCase();
  const deriv = (derivative || '').toUpperCase();

  // Build lookup key
  const key = `${cat}.${deriv}`;
  const scenes = SCENE_MAP[key];
  if (!scenes || scenes.length === 0) return undefined;

  // Pick a scene — use variantIndex for determinism or random
  const scene = variantIndex !== undefined
    ? scenes[variantIndex % scenes.length]
    : scenes[Math.floor(Math.random() * scenes.length)];

  // Get anti-patterns
  const antiKey = `${cat}_${deriv}`;
  const antiPatterns = SCENE_ANTI_PATTERNS[antiKey] || [];

  // Get bokeh policy
  const bokehKey = `${cat}_${deriv}`;
  const policy = BOKEH_POLICIES[bokehKey];
  const bokehPolicy = policy
    ? `BOKEH POLICY: ${policy.default_sharp ? 'DEFAULT SHARP' : 'SELECTIVE BOKEH'} (${policy.min_fstop}). ${policy.exception_note}`
    : '';

  return { scene, antiPatterns, bokehPolicy };
}

/**
 * 🏗️ Build the complete scene directive prompt section
 */
export function buildSceneDirectivePrompt(
  category: string,
  derivative: string,
  variantIndex?: number
): string {
  const result = getSceneDirective(category, derivative, variantIndex);
  if (!result) return '';

  const parts = [
    `\n📸 SCENE DIRECTIVE (Industry Standard):`,
    result.scene,
  ];

  if (result.bokehPolicy) {
    parts.push(result.bokehPolicy);
  }

  if (result.antiPatterns.length > 0) {
    parts.push(`\n🚫 SCENE ANTI-PATTERNS:`);
    result.antiPatterns.forEach(ap => parts.push(`• ${ap}`));
  }

  return parts.join('\n');
}
