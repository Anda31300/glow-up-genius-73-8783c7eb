/**
 * 🧬 ORGANIC VOCABULARY - SCIENTIFIC TERMINOLOGY SYSTEM
 *
 * Remplace les termes vagues ("good lighting", "nice texture") par un vocabulaire scientifique
 * précis basé sur la physique optique et la biologie.
 *
 * LOI DE LA MATIÈRE: Detail ≠ Noise. Texture must be BIOLOGICAL and category-specific.
 *
 * @author Claude Code (Sonnet 4.5)
 * @date 2025-12-13
 * @version 1.0.0
 */

export interface OrganicVocabularySet {
  texture: string;
  lighting: string;
  camera: string;
  eyes?: string; // 🆕 v3.0.1 - Soul Signal (Portrait only)
}

// 🆕 v5.0 - Extended Animal Vocabulary Interface
export interface AnimalVocabularySet extends OrganicVocabularySet {
  eyes: string;           // Tapetum lucidum, corneal reflection
  nose: string;           // Rhinarium texture
  fur: string;            // Kajiya-Kay model, anisotropic reflection
  feathers?: string;      // Iridescent sheen, layered keratin
  scales?: string;        // Geometric patterns, reptilian texture
  whiskers?: string;      // Vibrissae physics
}

export const ORGANIC_VOCABULARY = {
  // ========================================
  // HUMAN (Portrait, Selfie, Couple/Group)
  // ========================================
  portrait: {
    texture: `Subsurface scattering (SSS) for realistic skin translucency, irregular skin topology with natural pore variance (T-zone larger, cheeks medium), vellus hair on jawline and temples, skin turgor (natural elasticity and micro-relief), realistic oily zones (T-zone subtle shine), epidermal translucency with vascularity hints (subtle vein visibility on thin-skin zones)`,

    lighting: `Catchlights in iris (vital for lifelike eyes), soft shadow fall-off following inverse square law, Rembrandt triangle or loop lighting pattern, ambient occlusion in facial crevices, natural light directionality (not flat studio lighting)`,

    camera: `85mm portrait lens equivalent, f/1.8-2.8 aperture for natural bokeh (subject sharp, background soft), eye-level perspective, natural depth compression`,

    // 🆕 v3.0.1 - Soul Signal (Eye Physics)
    eyes: `Wet eye surface (lacrimal film with subtle moisture reflection), sharp environment reflection in iris (catchlight quality), defined limbal rings (dark outer iris border), scleral vasculature hints (fine red lines on whites), natural pupil dilation appropriate to lighting, corneal specular highlight (wet sphere reflection)`
  },

  // ========================================
  // FOOD / BOISSON
  // ========================================
  food: {
    texture: `Specular highlights on liquids and sauces (realistic light reflection), crispy textures via high-frequency detail (NOT digital noise), steam diffusion for hot dishes (Rayleigh scattering, realistic vapor), caramelization accuracy (Maillard reaction browns), liquid surface tension (meniscus, realistic fluid behavior), fresh ingredient turgor (natural firmness)`,

    lighting: `45° overhead angle (appetizing perspective), soft fill from reflector, warm color temperature (2700-3200K for appetizing warmth), gradient background lighting, specular kick light on hero elements`,

    camera: `Macro 100mm lens equivalent, f/4-5.6 aperture (shallow DOF on garnish, hero element sharp), 45° downward angle, selective focus`
  },

  // ========================================
  // PRODUCT / E-COMMERCE
  // ========================================
  product: {
    texture: `Material correctness (metal specularity matching IOR, glass refraction index accuracy, fabric weave detail), tactile surface relief, structural micro-detail (stitching, grain, texture), label/text sharpness and legibility`,

    lighting: `Studio strobe 3-point lighting setup (key + fill + rim), softbox diffusion (gradient quality light), gradient background lighting (white sweep with soft falloff), rim light separation from background, controlled specular highlights`,

    camera: `Tilt-shift lens for product shots (parallel perspective, no distortion), f/11-16 aperture (full-frame sharpness, everything in focus), eye-level or slightly elevated, pure white/gray sweep background`
  },

  // ========================================
  // ANIMAL / PET - 🆕 v5.0 ZOOLOGICAL PHYSICS
  // ========================================
  animal: {
    texture: `Fur directionality (individual hair strands visible), wet nose specularity (realistic moisture), eye shine (tapetum lucidum reflection in canine/feline eyes), whisker definition (fine detail), coat texture variance (undercoat vs guard hairs), paw pad texture`,

    lighting: `Natural outdoor lighting preferred, soft directional light (fur texture visible), catchlights in eyes (vital for expression), rim light on fur edges (separation from background), avoid harsh overhead (flattens fur texture)`,

    camera: `85-135mm equivalent (compression flatters animal features), f/2.8-4 aperture (subject sharp, background soft), eye-level perspective (from animal's viewpoint, not looking down), fast shutter (freeze motion)`,

    // 🆕 v5.0 - ZOOLOGICAL VOCABULARY (Scientific Animal Physics)

    // 👁️ EYES - The Soul Signal for Animals
    eyes: `Tapetum lucidum reflection (natural eye glow in low light - characteristic of mammals), sharp pupil definition (round for dogs, vertical slit for cats), moist corneal surface (wet sphere reflection), bright catchlights (vital for lifelike expression), iris color accuracy (amber, brown, blue, heterochromia preservation), scleral exposure appropriate to species`,

    // 👃 NOSE/SNOUT - Rhinarium Physics
    nose: `Rhinarium texture (wet nose bump map with micro-relief), nostril definition and moisture highlights, species-specific nose shape (canine leather nose vs feline smaller nose), tactile whisker pads (vibrissae follicle bases visible), muzzle fur transition zone`,

    // 🦊 FUR/COAT - Kajiya-Kay Hair Model
    fur: `Anisotropic reflection (fur shine following hair direction), Kajiya-Kay hair shading model for realistic strand rendering, individual guard hairs vs soft undercoat layering, coat pattern accuracy (breed-specific markings SACRED), natural grooming texture (not artificially smooth), volumetric fur depth (3D coat appearance), color gradient accuracy in multi-tone coats`,

    // 🦜 FEATHERS - Avian Physics (Birds)
    feathers: `Iridescent sheen (structural coloration from keratin layers), layered feathering (contour feathers over down), barb and barbule micro-structure (visible in close-ups), preening oil sheen (natural waterproofing gloss), flight feather rigidity vs body feather softness, species-specific plumage patterns`,

    // 🦎 SCALES - Reptilian/Fish Physics
    scales: `Geometric scale patterns (species-accurate tessellation), keratin layer reflectivity (dry vs wet appearance), iridescent micro-texture on certain species, scale overlap direction and shadow, belly vs dorsal scale differentiation, shed-ready vs fresh scale appearance`,

    // 🐱 WHISKERS - Vibrissae Physics
    whiskers: `Tactile vibrissae (thick sensory hairs), whisker follicle visibility at base, natural curve and taper (thicker at base), species-appropriate whisker count and placement, whisker pad muscle definition, slight motion blur acceptable (natural movement)`
  },

  // ========================================
  // FASHION / TENUE
  // ========================================
  fashion: {
    texture: `Fabric drape physics (gravity-accurate fold patterns), textile weave detail (visible fabric structure), garment construction accuracy (seams, darts, pleats), material-correct specularity (silk sheen vs cotton matte), wrinkle realism (stress points at joints), texture contrast (smooth vs textured fabrics)`,

    lighting: `Fashion editorial lighting (strong key with controlled shadows), backlight/rim light for fabric separation, soft fill to preserve texture detail, high contrast acceptable (dramatic fashion aesthetic), color temperature matching fabric tones`,

    camera: `50-85mm equivalent (natural perspective for full body), f/4-5.6 aperture (outfit sharp, background soft), full-body or 3/4 framing, vertical orientation preferred, dynamic poses (movement in fabric)`
  },

  // ========================================
  // UNIVERSAL (Fallback)
  // ========================================
  universal: {
    texture: `High-frequency surface detail with material-correct light response, tactile micro-structure (texture you can "feel" visually), structural relief and depth, detail preservation (NOT digital noise addition)`,

    lighting: `Directional key light with controlled shadow gradient, ambient occlusion for depth perception, soft fill to preserve shadow detail, natural light quality (avoid flat artificial look), color temperature appropriate to scene mood`,

    camera: `Appropriate focal length for subject (no distortion), aperture matched to desired depth of field, natural perspective (eye-level unless creative intent), high optical resolution`
  }
};

/**
 * Get organic vocabulary for a category
 * 🆕 v5.0 - Extended to support animal-specific aspects (fur, feathers, scales, nose, whiskers)
 */
export function getOrganicVocabulary(
  category: string,
  aspect: 'texture' | 'lighting' | 'camera' | 'eyes' | 'fur' | 'feathers' | 'scales' | 'nose' | 'whiskers'
): string {
  const categoryKey = mapCategoryToVocabulary(category);
  const vocab = ORGANIC_VOCABULARY[categoryKey];

  // Eyes aspect exists for portrait AND animal
  if (aspect === 'eyes') {
    return (vocab as OrganicVocabularySet)?.eyes || '';
  }

  // 🆕 v5.0 - Animal-specific aspects
  if (categoryKey === 'animal') {
    const animalVocab = vocab as AnimalVocabularySet;
    if (aspect === 'fur') return animalVocab?.fur || '';
    if (aspect === 'feathers') return animalVocab?.feathers || '';
    if (aspect === 'scales') return animalVocab?.scales || '';
    if (aspect === 'nose') return animalVocab?.nose || '';
    if (aspect === 'whiskers') return animalVocab?.whiskers || '';
  }

  // v10.0: Type-safe indexing with fallback to universal vocabulary
  return (vocab as Record<string, string>)?.[aspect] || (ORGANIC_VOCABULARY.universal as Record<string, string>)[aspect] || '';
}

/**
 * 🆕 v5.0 - Get complete animal vocabulary for buildAnimalPhysics()
 */
export function getAnimalVocabulary(textureType?: 'FUR' | 'FEATHER' | 'SCALE'): {
  eyes: string;
  nose: string;
  coat: string;
  whiskers: string;
} {
  const animalVocab = ORGANIC_VOCABULARY.animal as AnimalVocabularySet;

  // Select coat type based on texture
  let coatVocab: string = animalVocab.fur; // Default to fur
  if (textureType === 'FEATHER') {
    coatVocab = animalVocab.feathers ?? animalVocab.fur;
  } else if (textureType === 'SCALE') {
    coatVocab = animalVocab.scales ?? animalVocab.fur;
  }

  return {
    eyes: animalVocab.eyes,
    nose: animalVocab.nose,
    coat: coatVocab,
    whiskers: animalVocab.whiskers ?? ''
  };
}

/**
 * Map user-facing category to vocabulary key
 */
function mapCategoryToVocabulary(category: string): keyof typeof ORGANIC_VOCABULARY {
  const catLower = category.toLowerCase();

  if (catLower.includes('selfie') || catLower.includes('portrait') || catLower.includes('couple') || catLower.includes('group')) {
    return 'portrait';
  }
  if (catLower.includes('food') || catLower.includes('boisson') || catLower.includes('drink')) {
    return 'food';
  }
  if (catLower.includes('product') || catLower.includes('produit') || catLower.includes('commerce')) {
    return 'product';
  }
  if (catLower.includes('animal') || catLower.includes('pet') || catLower.includes('chien') || catLower.includes('chat')) {
    return 'animal';
  }
  if (catLower.includes('fashion') || catLower.includes('mode') || catLower.includes('tenue') || catLower.includes('outfit')) {
    return 'fashion';
  }

  return 'universal';
}

/**
 * Replace vague terms with scientific equivalents
 */
export function scientificReplacement(text: string): string {
  return text
    .replace(/good lighting/gi, 'directional lighting with controlled shadow gradient')
    .replace(/nice light/gi, 'soft directional light with natural falloff')
    .replace(/great texture/gi, 'high-frequency surface detail with material-correct response')
    .replace(/enhance quality/gi, 'optimize optical characteristics')
    .replace(/improve image/gi, 'refine according to physical principles')
    .replace(/beautiful/gi, 'aesthetically optimized')
    .replace(/\bnice\b/gi, 'optically correct');
}
