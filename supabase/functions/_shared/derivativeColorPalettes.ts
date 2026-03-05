/**
 * 🎨 DERIVATIVE COLOR PALETTES - DYNAMIC COLOR HARMONY ENGINE
 *
 * Phase 2 du Creative Mode Intelligence System
 *
 * PRINCIPE:
 * - Ce n'est PAS une liste de couleurs statiques
 * - C'est un moteur d'ADAPTATION CHROMATIQUE intelligent
 * - Basé sur la THÉORIE DES COULEURS (Roue Chromatique)
 *
 * LOGIQUE:
 * - HUMAIN: Théorie des couleurs (Complémentaire/Analogue selon skin tone)
 * - NON-HUMAIN: Psychologie des couleurs commerciale
 *
 * v9.8 FIX: SKIN SAFETY CAP
 * Human categories get CAPPED contrast/saturation to prevent "bumpy skin".
 * - Max Contrast: 110% (instead of 125-130%)
 * - Max Saturation: 120% (instead of 140%)
 * - Reason: FLUX exaggerates skin micro-contrast at high values → orange/spotty skin
 *
 * @version 9.8.0
 * @date 2025-12-27
 */

// ============================================================================
// 🎨 TYPES & INTERFACES
// ============================================================================

export type SkinToneBucket = 'warm' | 'cool' | 'neutral';
export type ColorTheory = 'complementary' | 'analogous' | 'triadic' | 'neutral';
export type ColorBias = 'warm' | 'cool' | 'neutral';

export interface ColorPalette {
  name: string;
  primary: string;      // Hex color
  secondary: string;    // Hex color
  accent: string;       // Hex color
  shadows: string;      // Hex for shadow tones
  highlights: string;   // Hex for highlight tones
  theory: ColorTheory;
  bias: ColorBias;
  saturationMultiplier: number;  // 0.5-1.5 based on intensity
  contrastMultiplier: number;    // 0.8-1.3 based on intensity
}

export interface ColorPaletteDirective {
  paletteName: string;
  directive: string;    // Full prompt directive string
}

// ============================================================================
// 🧠 SKIN TONE NORMALIZATION
// ============================================================================

/**
 * 🧠 Normalize Gemini's skin tone string to a logical bucket
 *
 * WARM: warm, golden, olive, yellow, brown, dark, tan, caramel, amber
 * COOL: cool, pink, rosy, pale, fair, porcelain, ivory
 * NEUTRAL: neutral, beige, medium, or undetected
 */
export function normalizeSkinToneBucket(detectedSkinTone: string | undefined): SkinToneBucket {
  if (!detectedSkinTone) return 'neutral';

  const lower = detectedSkinTone.toLowerCase();

  // WARM bucket keywords
  if (
    lower.includes('warm') ||
    lower.includes('golden') ||
    lower.includes('olive') ||
    lower.includes('yellow') ||
    lower.includes('brown') ||
    lower.includes('dark') ||
    lower.includes('tan') ||
    lower.includes('caramel') ||
    lower.includes('amber') ||
    lower.includes('bronze')
  ) {
    return 'warm';
  }

  // COOL bucket keywords
  if (
    lower.includes('cool') ||
    lower.includes('pink') ||
    lower.includes('rosy') ||
    lower.includes('pale') ||
    lower.includes('fair') ||
    lower.includes('porcelain') ||
    lower.includes('ivory') ||
    lower.includes('blue')
  ) {
    return 'cool';
  }

  // Default to neutral
  return 'neutral';
}

// ============================================================================
// 🎯 CATEGORY CLASSIFICATION
// ============================================================================

export type CategoryType = 'human' | 'food' | 'product' | 'nature' | 'architecture' | 'animal';

/**
 * 🎯 Classify category for color logic branching
 */
export function classifyCategoryForColor(category: string): CategoryType {
  const lower = (category || '').toLowerCase();

  if (
    lower.includes('selfie') ||
    lower.includes('portrait') ||
    lower.includes('headshot') ||
    lower.includes('couple') ||
    lower.includes('group') ||
    lower.includes('fashion')
  ) {
    return 'human';
  }

  if (lower.includes('food') || lower.includes('beverage') || lower.includes('restaurant')) {
    return 'food';
  }

  if (lower.includes('product') || lower.includes('tech') || lower.includes('object')) {
    return 'product';
  }

  if (lower.includes('nature') || lower.includes('landscape') || lower.includes('outdoor')) {
    return 'nature';
  }

  if (lower.includes('architecture') || lower.includes('interior') || lower.includes('real estate')) {
    return 'architecture';
  }

  if (lower.includes('pet') || lower.includes('animal')) {
    return 'animal';
  }

  // Default to human for portraits
  return 'human';
}

// ============================================================================
// 🎨 BASE COLOR PALETTES (HEX VALUES)
// ============================================================================

/**
 * 💼 LINKEDIN / PROFESSIONAL PALETTES
 * Trust, competence, authority
 */
const LINKEDIN_PALETTES = {
  // Classic Navy (for neutral skin)
  classic: {
    name: 'Trustworthy Corporate',
    primary: '#1E3A5F',     // Deep Navy Blue
    secondary: '#4A5568',   // Cool Grey
    accent: '#FFFFFF',      // Crisp White
    shadows: '#2D3748',     // Charcoal
    highlights: '#F7FAFC',  // Off-White
    theory: 'neutral' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  // Teal variant (for warm skin - COMPLEMENTARY)
  warmSkin: {
    name: 'Executive Teal',
    primary: '#008080',     // Teal (complementary to warm orange skin)
    secondary: '#4A5568',   // Cool Grey
    accent: '#FFFFFF',      // Crisp White
    shadows: '#234E52',     // Deep Teal
    highlights: '#E6FFFA',  // Mint White
    theory: 'complementary' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  // Slate variant (for cool skin - ANALOGOUS)
  coolSkin: {
    name: 'Corporate Slate',
    primary: '#708090',     // Slate Grey-Blue
    secondary: '#A0AEC0',   // Light Grey
    accent: '#FFFFFF',      // Crisp White
    shadows: '#4A5568',     // Medium Grey
    highlights: '#EDF2F7',  // Light Grey-White
    theory: 'analogous' as ColorTheory,
    bias: 'neutral' as ColorBias
  }
};

/**
 * 💕 DATING / ROMANCE PALETTES
 * Warmth, attraction, approachability
 */
const DATING_PALETTES = {
  // Golden Hour Romance
  goldenHour: {
    name: 'Golden Hour Romance',
    primary: '#D69E2E',     // Warm Gold
    secondary: '#ED8936',   // Soft Orange
    accent: '#FBD38D',      // Light Gold
    shadows: '#744210',     // Deep Amber
    highlights: '#FFFAF0',  // Warm White
    theory: 'analogous' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  // Soft Coral (for cool skin - adds warmth without clash)
  softCoral: {
    name: 'Soft Coral Glow',
    primary: '#FC8181',     // Soft Coral
    secondary: '#F6AD55',   // Peach
    accent: '#FED7D7',      // Light Pink
    shadows: '#C53030',     // Deep Rose
    highlights: '#FFF5F5',  // Rose White
    theory: 'analogous' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  // Warm Sunset (for warm skin - controlled warmth)
  warmSunset: {
    name: 'Sunset Embrace',
    primary: '#DD6B20',     // Burnt Orange
    secondary: '#D69E2E',   // Gold
    accent: '#FEEBC8',      // Cream
    shadows: '#7B341E',     // Deep Brown
    highlights: '#FFFAF0',  // Warm Cream
    theory: 'analogous' as ColorTheory,
    bias: 'warm' as ColorBias
  }
};

/**
 * 🏖️ VACATION / TRAVEL PALETTES
 * Adventure, freedom, tropical vibes
 */
const VACATION_PALETTES = {
  // Tropical Teal-Orange (Cinema style)
  tropical: {
    name: 'Tropical Paradise',
    primary: '#00CED1',     // Turquoise (water)
    secondary: '#FF6347',   // Coral (sun)
    accent: '#FFD700',      // Gold (sand)
    shadows: '#008B8B',     // Deep Teal
    highlights: '#FFFACD',  // Lemon Chiffon
    theory: 'complementary' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  // Mediterranean Blue
  mediterranean: {
    name: 'Mediterranean Dream',
    primary: '#4169E1',     // Royal Blue
    secondary: '#FFFFFF',   // White (buildings)
    accent: '#FFD700',      // Gold (sun)
    shadows: '#191970',     // Midnight Blue
    highlights: '#F0F8FF',  // Alice Blue
    theory: 'triadic' as ColorTheory,
    bias: 'cool' as ColorBias
  }
};

/**
 * 📱 SOCIAL MEDIA PALETTES
 * Trendy, eye-catching, scroll-stopping
 */
const SOCIAL_PALETTES = {
  modern: {
    name: 'Modern Vibrant',
    primary: '#6B46C1',     // Vibrant Purple
    secondary: '#ED64A6',   // Hot Pink
    accent: '#4FD1C5',      // Teal
    shadows: '#44337A',     // Deep Purple
    highlights: '#FAF5FF',  // Lavender White
    theory: 'triadic' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  clean: {
    name: 'Clean Contemporary',
    primary: '#2B6CB0',     // Blue
    secondary: '#38B2AC',   // Teal
    accent: '#FFFFFF',      // White
    shadows: '#2C5282',     // Deep Blue
    highlights: '#EBF8FF',  // Light Blue
    theory: 'analogous' as ColorTheory,
    bias: 'cool' as ColorBias
  }
};

/**
 * 🔮 CYBERPUNK / TECH NOIR PALETTES - v7.8.1
 * Dystopian, neon-lit, futuristic
 */
const CYBERPUNK_PALETTES = {
  neonNoir: {
    name: 'Neon Noir Dystopia',
    primary: '#00FFFF',     // Cyan Neon
    secondary: '#FF00FF',   // Magenta Neon
    accent: '#FF3399',      // Hot Pink
    shadows: '#0D0D0D',     // Deep Black
    highlights: '#1A1A2E',  // Dark Blue-Black
    theory: 'complementary' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  matrixGreen: {
    name: 'Matrix Tech',
    primary: '#00FF41',     // Matrix Green
    secondary: '#0D0D0D',   // Black
    accent: '#39FF14',      // Neon Green
    shadows: '#001100',     // Deep Green-Black
    highlights: '#0A2E0A',  // Dark Green
    theory: 'analogous' as ColorTheory,
    bias: 'cool' as ColorBias
  }
};

/**
 * 🏎️ SUPERCARS / LUXURY AUTOMOTIVE PALETTES - v7.8.1
 * Premium, sleek, motorsport heritage
 */
const SUPERCARS_PALETTES = {
  ferrariRed: {
    name: 'Racing Heritage',
    primary: '#FF2800',     // Ferrari Red
    secondary: '#1A1A1A',   // Carbon Black
    accent: '#FFD700',      // Gold Accents
    shadows: '#0D0D0D',     // Deep Black
    highlights: '#F5F5F5',  // Silver White
    theory: 'complementary' as ColorTheory,
    bias: 'neutral' as ColorBias
  },
  luxuryChrome: {
    name: 'Luxury Chrome',
    primary: '#C0C0C0',     // Chrome Silver
    secondary: '#1A1A1A',   // Carbon Black
    accent: '#0066FF',      // Electric Blue
    shadows: '#2D2D2D',     // Dark Grey
    highlights: '#FFFFFF',  // Pure White
    theory: 'neutral' as ColorTheory,
    bias: 'cool' as ColorBias
  }
};

/**
 * 🎉 PARTY / NIGHTLIFE PALETTES - v7.8.1
 * Festive, vibrant, celebration
 */
const PARTY_PALETTES = {
  clubNight: {
    name: 'Club Night Vibrant',
    primary: '#FF1493',     // Deep Pink
    secondary: '#8A2BE2',   // Blue Violet
    accent: '#FFD700',      // Gold (champagne)
    shadows: '#1A0A2E',     // Deep Purple-Black
    highlights: '#FFE4E1',  // Misty Rose
    theory: 'triadic' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  celebration: {
    name: 'Celebration Gold',
    primary: '#FFD700',     // Gold
    secondary: '#FF69B4',   // Hot Pink
    accent: '#00CED1',      // Turquoise
    shadows: '#8B4513',     // Deep Bronze
    highlights: '#FFFACD',  // Lemon Chiffon
    theory: 'triadic' as ColorTheory,
    bias: 'warm' as ColorBias
  }
};

/**
 * 🍽️ FOOD / RESTAURANT PALETTES
 * Appetizing, fresh, delicious
 */
const FOOD_PALETTES = {
  gourmet: {
    name: 'Gourmet Warmth',
    primary: '#C53030',     // Rich Red (appetite stimulant)
    secondary: '#D69E2E',   // Golden (freshness)
    accent: '#48BB78',      // Fresh Green
    shadows: '#742A2A',     // Deep Burgundy
    highlights: '#FFFFF0',  // Ivory
    theory: 'triadic' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  fresh: {
    name: 'Fresh & Natural',
    primary: '#38A169',     // Fresh Green
    secondary: '#ED8936',   // Orange
    accent: '#FEFCBF',      // Light Yellow
    shadows: '#276749',     // Forest Green
    highlights: '#F0FFF4',  // Mint White
    theory: 'complementary' as ColorTheory,
    bias: 'neutral' as ColorBias
  }
};

/**
 * 📦 PRODUCT / E-COMMERCE PALETTES
 * Clean, accurate, commercial
 */
const PRODUCT_PALETTES = {
  sleekTech: {
    name: 'Sleek Minimalist',
    primary: '#FFFFFF',     // Pure White
    secondary: '#C0C0C0',   // Silver
    accent: '#0066FF',      // Electric Blue
    shadows: '#A0AEC0',     // Light Grey
    highlights: '#FFFFFF',  // Pure White
    theory: 'neutral' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  luxuryProduct: {
    name: 'Luxury Premium',
    primary: '#1A1A1A',     // Rich Black
    secondary: '#D4AF37',   // Gold
    accent: '#FFFFFF',      // White
    shadows: '#000000',     // Pure Black
    highlights: '#F5F5F5',  // Off-White
    theory: 'complementary' as ColorTheory,
    bias: 'neutral' as ColorBias
  }
};

/**
 * 🎭 EDITORIAL / MAGAZINE PALETTES
 * Dramatic, sophisticated, high-fashion
 */
const EDITORIAL_PALETTES = {
  dramatic: {
    name: 'Editorial Drama',
    primary: '#1A202C',     // Near Black
    secondary: '#718096',   // Cool Grey
    accent: '#E53E3E',      // Bold Red
    shadows: '#000000',     // Pure Black
    highlights: '#F7FAFC',  // Cool White
    theory: 'complementary' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  highFashion: {
    name: 'High Fashion Contrast',
    primary: '#FFFFFF',     // White
    secondary: '#000000',   // Black
    accent: '#D69E2E',      // Gold
    shadows: '#1A202C',     // Deep Grey
    highlights: '#FFFFFF',  // Pure White
    theory: 'neutral' as ColorTheory,
    bias: 'neutral' as ColorBias
  }
};

// ============================================================================
// 🧠 MAIN COLOR HARMONY ENGINE
// ============================================================================

/**
 * 🎨 GET DERIVATIVE COLOR PALETTE
 *
 * Main function - Returns an intelligent color palette based on:
 * - Derivative (context: LinkedIn, Dating, etc.)
 * - Category (human vs product vs food)
 * - Skin tone bucket (warm/cool/neutral) for humans
 * - Intensity (affects saturation and contrast)
 *
 * @param derivative - The context (LinkedIn, Dating, Vacation, etc.)
 * @param category - Category string (Selfie/Portrait, Food, Product, etc.)
 * @param skinToneBucket - Normalized to 'warm' | 'cool' | 'neutral'
 * @param intensity - 'subtle' | 'balanced' | 'intense'
 * @returns ColorPalette with HEX values and theory info
 */
export function getDerivativeColorPalette(
  derivative: string,
  category: string,
  skinToneBucket: SkinToneBucket,
  intensity: 'subtle' | 'balanced' | 'intense'
): ColorPalette {
  const derivativeLower = derivative.toLowerCase();
  const categoryType = classifyCategoryForColor(category);
  const isHuman = categoryType === 'human';

  // ═══════════════════════════════════════════════════════════════════════════
  // v9.8 SKIN SAFETY CAP - Prevent "bumpy/cabossé" skin on humans
  // ═══════════════════════════════════════════════════════════════════════════
  // FLUX exaggerates micro-contrast at high saturation/contrast values
  // Human skin becomes orange/spotty/bumpy at values > 110% contrast / 120% saturation
  // Non-human categories (products, food) can handle higher values
  // ═══════════════════════════════════════════════════════════════════════════
  const HUMAN_SATURATION_CAP = 1.20;  // Max 120% for humans (was 140%)
  const HUMAN_CONTRAST_CAP = 1.10;    // Max 110% for humans (was 125%)

  // Base intensity values
  const baseSaturation = { subtle: 0.6, balanced: 1.0, intense: 1.4 }[intensity] || 1.0;
  const baseContrast = { subtle: 0.85, balanced: 1.0, intense: 1.25 }[intensity] || 1.0;

  // Apply HUMAN SAFETY CAP if category is human
  const saturationMultiplier = isHuman
    ? Math.min(baseSaturation, HUMAN_SATURATION_CAP)
    : baseSaturation;
  const contrastMultiplier = isHuman
    ? Math.min(baseContrast, HUMAN_CONTRAST_CAP)
    : baseContrast;

  if (isHuman && (baseSaturation > HUMAN_SATURATION_CAP || baseContrast > HUMAN_CONTRAST_CAP)) {
    console.log(`[ColorPalette] 🛡️ v9.8 SKIN SAFETY CAP applied: sat=${baseSaturation}→${saturationMultiplier}, contrast=${baseContrast}→${contrastMultiplier}`);
  }

  let basePalette: Omit<ColorPalette, 'saturationMultiplier' | 'contrastMultiplier'>;

  console.log(`[ColorPalette] 🎨 Calculating: derivative="${derivative}", category="${categoryType}", skin="${skinToneBucket}", intensity="${intensity}"`);

  // ═══════════════════════════════════════════════════════════════════
  // 🧑 HUMAN LOGIC (Color Theory based on Skin Tone)
  // ═══════════════════════════════════════════════════════════════════
  if (isHuman) {
    // 💼 LINKEDIN / PROFESSIONAL
    if (derivativeLower.includes('linkedin') || derivativeLower.includes('professional') || derivativeLower.includes('professionnel')) {
      if (skinToneBucket === 'warm') {
        // WARM skin → Use COMPLEMENTARY (Teal) to make face pop
        basePalette = LINKEDIN_PALETTES.warmSkin;
        console.log(`[ColorPalette] 💼 LinkedIn + Warm Skin → Teal (Complementary)`);
      } else if (skinToneBucket === 'cool') {
        // COOL skin → Use ANALOGOUS (Slate) to avoid grey skin
        basePalette = LINKEDIN_PALETTES.coolSkin;
        console.log(`[ColorPalette] 💼 LinkedIn + Cool Skin → Slate (Analogous)`);
      } else {
        // NEUTRAL skin → Classic Navy
        basePalette = LINKEDIN_PALETTES.classic;
        console.log(`[ColorPalette] 💼 LinkedIn + Neutral Skin → Classic Navy`);
      }
    }
    // 💕 DATING / ROMANCE
    else if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
      // Dating ALWAYS uses warmth, but adapts tint
      if (skinToneBucket === 'cool') {
        // Cool skin needs soft coral (not harsh orange)
        basePalette = DATING_PALETTES.softCoral;
        console.log(`[ColorPalette] 💕 Dating + Cool Skin → Soft Coral`);
      } else if (skinToneBucket === 'warm') {
        // Warm skin can handle sunset tones
        basePalette = DATING_PALETTES.warmSunset;
        console.log(`[ColorPalette] 💕 Dating + Warm Skin → Sunset`);
      } else {
        basePalette = DATING_PALETTES.goldenHour;
        console.log(`[ColorPalette] 💕 Dating + Neutral Skin → Golden Hour`);
      }
    }
    // 🏖️ VACATION / TRAVEL
    else if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances') || derivativeLower.includes('travel')) {
      basePalette = VACATION_PALETTES.tropical;
      console.log(`[ColorPalette] 🏖️ Vacation → Tropical Teal-Orange`);
    }
    // 📱 SOCIAL MEDIA
    else if (derivativeLower.includes('social') || derivativeLower.includes('réseaux')) {
      basePalette = SOCIAL_PALETTES.modern;
      console.log(`[ColorPalette] 📱 Social Media → Modern Vibrant`);
    }
    // 🎭 EDITORIAL
    else if (derivativeLower.includes('editorial') || derivativeLower.includes('éditorial') || derivativeLower.includes('magazine')) {
      basePalette = EDITORIAL_PALETTES.dramatic;
      console.log(`[ColorPalette] 🎭 Editorial → Dramatic`);
    }
    // 🔮 CYBERPUNK / FUTURISTIC - v7.8.1
    else if (derivativeLower.includes('cyberpunk') || derivativeLower.includes('futuristic') || derivativeLower.includes('tech noir') || derivativeLower.includes('sci-fi')) {
      basePalette = CYBERPUNK_PALETTES.neonNoir;
      console.log(`[ColorPalette] 🔮 Cyberpunk → Neon Noir Dystopia`);
    }
    // 🏎️ SUPERCARS / AUTOMOTIVE - v7.8.1
    else if (derivativeLower.includes('supercar') || derivativeLower.includes('automotive') || derivativeLower.includes('racing') || derivativeLower.includes('car')) {
      basePalette = SUPERCARS_PALETTES.ferrariRed;
      console.log(`[ColorPalette] 🏎️ Supercars → Racing Heritage`);
    }
    // 🎉 PARTY / NIGHTLIFE - v7.8.1
    else if (derivativeLower.includes('party') || derivativeLower.includes('fête') || derivativeLower.includes('fete') || derivativeLower.includes('club') || derivativeLower.includes('nightlife')) {
      basePalette = PARTY_PALETTES.clubNight;
      console.log(`[ColorPalette] 🎉 Party → Club Night Vibrant`);
    }
    // Default for humans
    else {
      basePalette = SOCIAL_PALETTES.clean;
      console.log(`[ColorPalette] 👤 Default Human → Clean Contemporary`);
    }
  }
  // ═══════════════════════════════════════════════════════════════════
  // 📦 NON-HUMAN LOGIC (Commercial Psychology)
  // ═══════════════════════════════════════════════════════════════════
  else {
    // 🍽️ FOOD
    if (categoryType === 'food') {
      if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
        basePalette = FOOD_PALETTES.gourmet; // Romantic dinner vibes
        console.log(`[ColorPalette] 🍽️ Food + Dating → Gourmet Warmth`);
      } else if (derivativeLower.includes('linkedin') || derivativeLower.includes('professional')) {
        basePalette = PRODUCT_PALETTES.sleekTech; // Clean commercial
        console.log(`[ColorPalette] 🍽️ Food + Professional → Clean Commercial`);
      } else {
        basePalette = FOOD_PALETTES.fresh;
        console.log(`[ColorPalette] 🍽️ Food Default → Fresh & Natural`);
      }
    }
    // 📦 PRODUCT / TECH
    else if (categoryType === 'product') {
      if (derivativeLower.includes('linkedin') || derivativeLower.includes('professional')) {
        basePalette = PRODUCT_PALETTES.sleekTech;
        console.log(`[ColorPalette] 📦 Product + LinkedIn → Sleek Minimalist`);
      } else if (derivativeLower.includes('luxury') || derivativeLower.includes('premium')) {
        basePalette = PRODUCT_PALETTES.luxuryProduct;
        console.log(`[ColorPalette] 📦 Product + Luxury → Luxury Premium`);
      } else {
        basePalette = PRODUCT_PALETTES.sleekTech;
        console.log(`[ColorPalette] 📦 Product Default → Sleek Minimalist`);
      }
    }
    // 🐾 ANIMAL (v9.0.7: Force NATURAL saturation - ANTI-CARTOON)
    else if (categoryType === 'animal') {
      // v9.0.7 FIX: Animals ALWAYS get natural/documentary saturation
      // Override vivid settings to prevent cartoon appearance
      basePalette = {
        name: 'Documentary Wildlife',
        primary: '#8B7355',     // Natural earth brown
        secondary: '#6B7B4D',   // Organic green
        accent: '#D4A574',      // Natural tan
        shadows: '#3D3D3D',     // Documentary shadows
        highlights: '#F5F5DC',  // Natural beige highlights
        theory: 'neutral' as ColorTheory,
        bias: 'neutral' as ColorBias
      };
      // v16.0: Differentiate Faithful (documentary) vs Creative (editorial vibrant)
      // Faithful: 0.75x cap for documentary fidelity (no vivid cartoon colors)
      // Creative: 1.0x allows editorial pet photography with natural vibrant colors
      const isCreativeIntensity = intensity === 'balanced' || intensity === 'intense';
      const animalSaturation = isCreativeIntensity ? 1.0 : 0.75;
      console.log(`[ColorPalette] 🐾 Animal → Documentary Wildlife (v16.0: saturation=${animalSaturation}, creative=${isCreativeIntensity})`);

      return {
        ...basePalette,
        saturationMultiplier: animalSaturation,
        contrastMultiplier: 1.0
      };
    }
    // 🏞️ NATURE / ARCHITECTURE
    else {
      basePalette = VACATION_PALETTES.mediterranean;
      console.log(`[ColorPalette] 🏞️ Nature/Arch Default → Mediterranean`);
    }
  }

  // Build final palette with intensity modulation
  return {
    ...basePalette,
    saturationMultiplier,
    contrastMultiplier
  };
}

// ============================================================================
// 📝 DIRECTIVE BUILDER
// ============================================================================

/**
 * 📝 BUILD COLOR PALETTE DIRECTIVE
 *
 * Converts the ColorPalette into a prompt directive string
 * Format: "COLOR PALETTE: [Name]. Primary=[Hex], Accent=[Hex]. Theory=[TheoryName]. Bias=[Warm/Cool]."
 */
export function buildColorPaletteDirective(palette: ColorPalette): ColorPaletteDirective {
  // v9.0.2: Renamed "BALANCED" to "STANDARD" to avoid confusion with intensity modes
  const intensityNote = palette.saturationMultiplier > 1
    ? 'VIVID: High saturation, strong contrast.'
    : palette.saturationMultiplier < 1
      ? 'MUTED: Low saturation, soft contrast.'
      : 'STANDARD: Normal saturation and contrast.';

  const theoryExplanation = {
    complementary: 'Colors opposite on the wheel for maximum pop.',
    analogous: 'Colors adjacent on the wheel for harmony.',
    triadic: 'Three colors equally spaced for dynamic balance.',
    neutral: 'Minimal color for clean, professional look.'
  }[palette.theory];

  const directive = `
🎨 COLOR PALETTE DIRECTIVE: "${palette.name}"
═══════════════════════════════════════════════════════════════════

📊 COLOR VALUES (Apply to zones):
• Primary Color: ${palette.primary}
• Secondary Color: ${palette.secondary}
• Accent Color: ${palette.accent}
• Shadow Tones: ${palette.shadows}
• Highlight Tones: ${palette.highlights}

🔬 COLOR THEORY: ${palette.theory.toUpperCase()}
${theoryExplanation}

🌡️ BIAS: ${palette.bias.toUpperCase()}
Apply a ${palette.bias} overall temperature to the image.

⚡ INTENSITY: ${intensityNote}
Saturation: ${Math.round(palette.saturationMultiplier * 100)}%
Contrast: ${Math.round(palette.contrastMultiplier * 100)}%

═══════════════════════════════════════════════════════════════════
`;

  console.log(`[ColorDirective] 📝 Built directive for "${palette.name}" (${palette.theory}/${palette.bias})`);

  return {
    paletteName: palette.name,
    directive
  };
}

// ============================================================================
// 🔧 UTILITY EXPORTS
// ============================================================================

/**
 * 🔧 ONE-SHOT FUNCTION: Get palette directive from raw inputs
 * Use this in enhance-image/index.ts
 */
export function getColorPaletteDirective(
  derivative: string,
  category: string,
  detectedSkinTone: string | undefined,
  intensity: 'subtle' | 'balanced' | 'intense'
): ColorPaletteDirective {
  // 1. Normalize skin tone to bucket
  const skinToneBucket = normalizeSkinToneBucket(detectedSkinTone);

  // 2. Get intelligent palette
  const palette = getDerivativeColorPalette(derivative, category, skinToneBucket, intensity);

  // 3. Build and return directive
  return buildColorPaletteDirective(palette);
}
