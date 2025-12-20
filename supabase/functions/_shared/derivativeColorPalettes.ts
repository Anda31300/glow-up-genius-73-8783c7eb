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
 * @version 6.9.3
 * @date 2025-12-20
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

/**
 * 💒 WEDDING / MARIAGE PALETTES (v7.1.0 - Audit Gap Fix)
 * Romantic, elegant, timeless. DRESS_LOCK = White/Cream preservation
 */
const WEDDING_PALETTES = {
  // Classic Romantic (soft whites, golds)
  romantic: {
    name: 'Romantic Wedding',
    primary: '#FFFAF0',     // Floral White (dress-safe)
    secondary: '#D4AF37',   // Elegant Gold
    accent: '#F5E6D3',      // Soft Champagne
    shadows: '#8B7355',     // Warm Taupe
    highlights: '#FFFFFF',  // Pure White
    theory: 'analogous' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  // Garden Wedding (soft greens, whites)
  garden: {
    name: 'Garden Wedding',
    primary: '#FFFAF0',     // Floral White
    secondary: '#9CAF88',   // Sage Green
    accent: '#F0E68C',      // Soft Gold
    shadows: '#556B2F',     // Olive shadow
    highlights: '#FFFFF0',  // Ivory
    theory: 'complementary' as ColorTheory,
    bias: 'neutral' as ColorBias
  },
  // Elegant Evening (soft blues, silvers)
  evening: {
    name: 'Evening Elegance',
    primary: '#F8F8FF',     // Ghost White
    secondary: '#C0C0C0',   // Silver
    accent: '#B8860B',      // Dark Gold
    shadows: '#4A5568',     // Cool Grey
    highlights: '#FFFFFF',  // Pure White
    theory: 'neutral' as ColorTheory,
    bias: 'cool' as ColorBias
  }
};

/**
 * 🎉 PARTY / FÊTE PALETTES (v7.1.0 - Audit Gap Fix)
 * Vibrant, flashy, energetic. Nightlife-optimized colors.
 */
const PARTY_PALETTES = {
  // Vibrant Club (neons, purples)
  vibrant: {
    name: 'Vibrant Party',
    primary: '#8B5CF6',     // Neon Purple
    secondary: '#EC4899',   // Hot Pink
    accent: '#06B6D4',      // Cyan
    shadows: '#4C1D95',     // Deep Purple
    highlights: '#F5F3FF',  // Light Lavender
    theory: 'triadic' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  // Golden Celebration (golds, reds)
  celebration: {
    name: 'Golden Celebration',
    primary: '#F59E0B',     // Amber Gold
    secondary: '#EF4444',   // Festive Red
    accent: '#FBBF24',      // Bright Gold
    shadows: '#92400E',     // Deep Amber
    highlights: '#FFFBEB',  // Warm White
    theory: 'analogous' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  // Cocktail Chic (teals, corals)
  cocktail: {
    name: 'Cocktail Chic',
    primary: '#14B8A6',     // Teal
    secondary: '#F97316',   // Coral Orange
    accent: '#FBBF24',      // Gold
    shadows: '#115E59',     // Deep Teal
    highlights: '#F0FDFA',  // Mint White
    theory: 'complementary' as ColorTheory,
    bias: 'neutral' as ColorBias
  }
};

/**
 * 🤖 CYBERPUNK PALETTES (v7.8.0)
 * Neon-drenched, futuristic, dystopian tech aesthetic
 */
const CYBERPUNK_PALETTES = {
  // Classic Neon (cyan/magenta)
  neon: {
    name: 'Neon Dystopia',
    primary: '#00FFFF',     // Electric Cyan
    secondary: '#FF00FF',   // Magenta
    accent: '#39FF14',      // Matrix Green
    shadows: '#0D0221',     // Deep Purple-Black
    highlights: '#1A1A2E',  // Dark Blue-Purple
    theory: 'complementary' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  // Blade Runner (amber/teal)
  bladerunner: {
    name: 'Blade Runner',
    primary: '#14B8A6',     // Teal
    secondary: '#F59E0B',   // Amber
    accent: '#EC4899',      // Hot Pink
    shadows: '#1F2937',     // Dark Grey
    highlights: '#111827',  // Near Black
    theory: 'complementary' as ColorTheory,
    bias: 'neutral' as ColorBias
  },
  // Matrix Green
  matrix: {
    name: 'Matrix Digital',
    primary: '#22C55E',     // Matrix Green
    secondary: '#10B981',   // Emerald
    accent: '#00FF00',      // Bright Green
    shadows: '#052E16',     // Deep Forest
    highlights: '#064E3B',  // Dark Emerald
    theory: 'analogous' as ColorTheory,
    bias: 'cool' as ColorBias
  }
};

/**
 * 🏎️ SUPERCARS PALETTES (v7.8.0)
 * Luxury automotive, sleek metallics, prestige colors
 */
const SUPERCARS_PALETTES = {
  // Racing Red (Ferrari, Lamborghini)
  racing: {
    name: 'Racing Heritage',
    primary: '#DC2626',     // Ferrari Red
    secondary: '#1F2937',   // Carbon Black
    accent: '#F59E0B',      // Racing Gold
    shadows: '#7F1D1D',     // Deep Red
    highlights: '#FEE2E2',  // Light Red Tint
    theory: 'complementary' as ColorTheory,
    bias: 'warm' as ColorBias
  },
  // Metallic Luxury (chrome, silver)
  metallic: {
    name: 'Metallic Luxury',
    primary: '#9CA3AF',     // Chrome Silver
    secondary: '#374151',   // Gunmetal
    accent: '#FBBF24',      // Gold Accent
    shadows: '#1F2937',     // Dark Metal
    highlights: '#F3F4F6',  // Bright Chrome
    theory: 'neutral' as ColorTheory,
    bias: 'cool' as ColorBias
  },
  // Exotic (Lamborghini greens, McLaren orange)
  exotic: {
    name: 'Exotic Performance',
    primary: '#16A34A',     // Verde Mantis
    secondary: '#F97316',   // McLaren Orange
    accent: '#1F2937',      // Carbon Fiber
    shadows: '#14532D',     // Deep Green
    highlights: '#DCFCE7',  // Light Green Tint
    theory: 'complementary' as ColorTheory,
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

  // Intensity modulation
  const saturationMultiplier = { subtle: 0.6, balanced: 1.0, intense: 1.4 }[intensity] || 1.0;
  const contrastMultiplier = { subtle: 0.85, balanced: 1.0, intense: 1.25 }[intensity] || 1.0;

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
    // 💒 WEDDING / MARIAGE (v7.1.0 - Audit Gap Fix)
    else if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage') || derivativeLower.includes('bridal')) {
      // Adapt based on skin tone for color harmony
      if (skinToneBucket === 'warm') {
        basePalette = WEDDING_PALETTES.romantic; // Warm skin + warm gold = harmony
        console.log(`[ColorPalette] 💒 Wedding + Warm Skin → Romantic Gold`);
      } else if (skinToneBucket === 'cool') {
        basePalette = WEDDING_PALETTES.evening; // Cool skin + silver = elegant
        console.log(`[ColorPalette] 💒 Wedding + Cool Skin → Evening Silver`);
      } else {
        basePalette = WEDDING_PALETTES.garden; // Neutral = versatile garden
        console.log(`[ColorPalette] 💒 Wedding + Neutral Skin → Garden Wedding`);
      }
    }
    // 🎉 PARTY / FÊTE (v7.1.0 - Audit Gap Fix)
    else if (derivativeLower.includes('party') || derivativeLower.includes('fête') || derivativeLower.includes('fete') || derivativeLower.includes('nightlife') || derivativeLower.includes('club')) {
      // Party uses vibrant colors regardless of skin tone
      if (intensity === 'intense') {
        basePalette = PARTY_PALETTES.vibrant; // Max energy for intense
        console.log(`[ColorPalette] 🎉 Party Intense → Vibrant Neon`);
      } else if (derivativeLower.includes('cocktail') || derivativeLower.includes('chic')) {
        basePalette = PARTY_PALETTES.cocktail; // Sophisticated party
        console.log(`[ColorPalette] 🎉 Party Cocktail → Chic Teal-Coral`);
      } else {
        basePalette = PARTY_PALETTES.celebration; // Golden celebration
        console.log(`[ColorPalette] 🎉 Party Default → Golden Celebration`);
      }
    }
    // 🤖 CYBERPUNK (v7.8.0)
    else if (derivativeLower.includes('cyberpunk') || derivativeLower.includes('neon') || derivativeLower.includes('dystop')) {
      if (intensity === 'intense') {
        basePalette = CYBERPUNK_PALETTES.neon; // Maximum neon for intense
        console.log(`[ColorPalette] 🤖 Cyberpunk Intense → Neon Dystopia`);
      } else if (derivativeLower.includes('matrix') || derivativeLower.includes('green')) {
        basePalette = CYBERPUNK_PALETTES.matrix; // Matrix green aesthetic
        console.log(`[ColorPalette] 🤖 Cyberpunk Matrix → Matrix Digital`);
      } else {
        basePalette = CYBERPUNK_PALETTES.bladerunner; // Blade Runner amber/teal
        console.log(`[ColorPalette] 🤖 Cyberpunk Default → Blade Runner`);
      }
    }
    // 🏎️ SUPERCARS (v7.8.0)
    else if (derivativeLower.includes('supercar') || derivativeLower.includes('automotive') || derivativeLower.includes('voiture') || derivativeLower.includes('car')) {
      if (intensity === 'intense' || derivativeLower.includes('racing') || derivativeLower.includes('ferrari')) {
        basePalette = SUPERCARS_PALETTES.racing; // Racing red for intense
        console.log(`[ColorPalette] 🏎️ Supercars Intense → Racing Heritage`);
      } else if (derivativeLower.includes('exotic') || derivativeLower.includes('lambo') || derivativeLower.includes('mclaren')) {
        basePalette = SUPERCARS_PALETTES.exotic; // Exotic greens/oranges
        console.log(`[ColorPalette] 🏎️ Supercars Exotic → Exotic Performance`);
      } else {
        basePalette = SUPERCARS_PALETTES.metallic; // Default metallic luxury
        console.log(`[ColorPalette] 🏎️ Supercars Default → Metallic Luxury`);
      }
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
      } else if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
        basePalette = WEDDING_PALETTES.romantic; // Wedding banquet vibes
        console.log(`[ColorPalette] 🍽️ Food + Wedding → Romantic Wedding`);
      } else if (derivativeLower.includes('party') || derivativeLower.includes('fête') || derivativeLower.includes('fete')) {
        basePalette = PARTY_PALETTES.celebration; // Party food vibes
        console.log(`[ColorPalette] 🍽️ Food + Party → Golden Celebration`);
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
      } else if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
        basePalette = WEDDING_PALETTES.evening; // Elegant product for wedding
        console.log(`[ColorPalette] 📦 Product + Wedding → Evening Elegance`);
      } else if (derivativeLower.includes('party') || derivativeLower.includes('fête') || derivativeLower.includes('fete')) {
        basePalette = PARTY_PALETTES.vibrant;
        console.log(`[ColorPalette] 📦 Product + Party → Vibrant Party`);
      } else {
        basePalette = PRODUCT_PALETTES.sleekTech;
        console.log(`[ColorPalette] 📦 Product Default → Sleek Minimalist`);
      }
    }
    // ═══════════════════════════════════════════════════════════════════
    // 🏞️ NATURE v7.4.0 GOLDEN MASTER: Now with derivative routing
    // ═══════════════════════════════════════════════════════════════════
    else if (categoryType === 'nature') {
      if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
        // Nature + Wedding = Soft Floral Palette (garden wedding vibes)
        basePalette = WEDDING_PALETTES.garden;
        console.log(`[ColorPalette] 🏞️ Nature + Wedding → Garden Wedding (Soft Floral)`);
      } else if (derivativeLower.includes('party') || derivativeLower.includes('fête') || derivativeLower.includes('fete')) {
        // Nature + Party = Vibrant outdoor party
        basePalette = PARTY_PALETTES.cocktail;
        console.log(`[ColorPalette] 🏞️ Nature + Party → Cocktail Chic`);
      } else if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre') || derivativeLower.includes('romantic')) {
        // Nature + Dating = Romantic sunset walk
        basePalette = DATING_PALETTES.goldenHour;
        console.log(`[ColorPalette] 🏞️ Nature + Dating → Golden Hour Romance`);
      } else if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances') || derivativeLower.includes('travel')) {
        // Nature + Vacation = Vibrant adventure
        basePalette = VACATION_PALETTES.tropical;
        console.log(`[ColorPalette] 🏞️ Nature + Vacation → Tropical Paradise`);
      } else {
        basePalette = VACATION_PALETTES.mediterranean;
        console.log(`[ColorPalette] 🏞️ Nature Default → Mediterranean Dream`);
      }
    }
    // ═══════════════════════════════════════════════════════════════════
    // 🐾 ANIMAL v7.4.0 GOLDEN MASTER: Now with derivative routing
    // ═══════════════════════════════════════════════════════════════════
    else if (categoryType === 'animal') {
      if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
        // Animal + Wedding = Elegant pet at wedding (soft, romantic)
        basePalette = WEDDING_PALETTES.romantic;
        console.log(`[ColorPalette] 🐾 Animal + Wedding → Romantic Wedding (Pet in ceremony)`);
      } else if (derivativeLower.includes('party') || derivativeLower.includes('fête') || derivativeLower.includes('fete')) {
        // Animal + Party = Fun pet party colors
        basePalette = PARTY_PALETTES.celebration;
        console.log(`[ColorPalette] 🐾 Animal + Party → Golden Celebration`);
      } else if (derivativeLower.includes('dating') || derivativeLower.includes('rencontre')) {
        // Animal + Dating = Cute pet profile pic, warm colors
        basePalette = DATING_PALETTES.softCoral;
        console.log(`[ColorPalette] 🐾 Animal + Dating → Soft Coral (Cute pet vibes)`);
      } else if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances')) {
        // Animal + Vacation = Adventure pet
        basePalette = VACATION_PALETTES.tropical;
        console.log(`[ColorPalette] 🐾 Animal + Vacation → Tropical Paradise`);
      } else {
        // Default: Natural, warm pet palette
        basePalette = SOCIAL_PALETTES.clean;
        console.log(`[ColorPalette] 🐾 Animal Default → Clean Contemporary`);
      }
    }
    // 🏛️ ARCHITECTURE v7.4.0
    else if (categoryType === 'architecture') {
      if (derivativeLower.includes('wedding') || derivativeLower.includes('mariage')) {
        basePalette = WEDDING_PALETTES.evening; // Elegant venue
        console.log(`[ColorPalette] 🏛️ Architecture + Wedding → Evening Elegance`);
      } else if (derivativeLower.includes('vacation') || derivativeLower.includes('vacances') || derivativeLower.includes('travel')) {
        basePalette = VACATION_PALETTES.mediterranean;
        console.log(`[ColorPalette] 🏛️ Architecture + Vacation → Mediterranean Dream`);
      } else if (derivativeLower.includes('linkedin') || derivativeLower.includes('professional') || derivativeLower.includes('real estate')) {
        basePalette = PRODUCT_PALETTES.sleekTech; // Clean commercial real estate
        console.log(`[ColorPalette] 🏛️ Architecture + Professional → Sleek Minimalist`);
      } else {
        basePalette = VACATION_PALETTES.mediterranean;
        console.log(`[ColorPalette] 🏛️ Architecture Default → Mediterranean Dream`);
      }
    }
    // Fallback for any other non-human category
    else {
      basePalette = VACATION_PALETTES.mediterranean;
      console.log(`[ColorPalette] 📦 Non-Human Default → Mediterranean`);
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
  const intensityNote = palette.saturationMultiplier > 1
    ? 'INTENSE: High saturation, strong contrast.'
    : palette.saturationMultiplier < 1
      ? 'SUBTLE: Low saturation, soft contrast.'
      : 'BALANCED: Standard saturation and contrast.';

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
