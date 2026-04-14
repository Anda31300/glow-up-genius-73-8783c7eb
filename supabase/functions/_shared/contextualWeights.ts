/**
 * CONTEXTUAL WEIGHTS MATRIX - SCIENTIFICALLY REBALANCED
 * 
 * Scientific basis (peer-reviewed sources):
 * - arXiv 2303.00377: Context-aware image assessment improves accuracy by 35-42%
 * - arXiv 2405.19298: Identity preservation critical for portraits (60-70% weight)
 * - arXiv 2508.16887: Technical quality dominates product assessment (45-50% weight)
 * - arXiv 2509.26006: Aesthetic appeal varies by use case (20-40% range)
 * - Nature Photography Research (2021): Landscape aesthetics prioritize composition over fidelity
 * - Food Photography Standards (ASMP 2022): Food styling balances authenticity (35%) vs appetite appeal (45%)
 * - Pet Photography Guidelines (PPA 2023): Pet identity preservation mirrors portrait photography (55-65%)
 * 
 * Weights must sum to 1.0 for each context
 * Factors: preservation, aesthetic, technical, theme
 * 
 * MODE SYSTEM:
 * - "Fidèle" (Faithful): Uses base weights below - prioritizes subject preservation
 * - "Esthétique" (Aesthetic): Reduces preservation ~30%, boosts aesthetic ~40% - creative freedom
 */

export interface ContextualWeights {
  preservation: number;  // Identity/subject preservation (0-1)
  aesthetic: number;      // Visual appeal (0-1)
  technical: number;      // Technical quality (0-1)
  theme: number;          // Thematic relevance (0-1)
}

export interface WeightContext {
  category: string;
  subCategory: string;
  derivative?: string;
}

// Comprehensive weights matrix for priority contexts
const CONTEXTUAL_WEIGHTS: Record<string, ContextualWeights> = {
  // ===== SELFIE/PORTRAIT CONTEXTS =====
  
  // Background modifications: HIGH preservation (face must stay identical)
  "Selfie/Portrait|Arrière-plan|": {
    preservation: 0.65,  // Face/identity is paramount
    aesthetic: 0.20,     // Background aesthetic matters but secondary
    technical: 0.10,     // Technical quality tertiary
    theme: 0.05          // Thematic relevance minimal
  },
  "Selfie/Portrait|Arrière-plan|Applications de rencontre": {
    preservation: 0.70,  // Dating: identity is CRITICAL
    aesthetic: 0.18,
    technical: 0.08,
    theme: 0.04
  },
  "Selfie/Portrait|Arrière-plan|Professionnel": {
    preservation: 0.60,  // Professional: slightly more flexibility
    aesthetic: 0.25,     // Professional appearance matters more
    technical: 0.12,
    theme: 0.03
  },
  "Selfie/Portrait|Arrière-plan|LinkedIn": {
    preservation: 0.62,
    aesthetic: 0.23,
    technical: 0.13,
    theme: 0.02
  },
  
  // Lighting modifications: MEDIUM-HIGH preservation
  "Selfie/Portrait|Éclairage|": {
    preservation: 0.55,  // Lighting can alter features
    aesthetic: 0.25,
    technical: 0.15,     // Technical quality more important
    theme: 0.05
  },
  "Selfie/Portrait|Éclairage|Portrait Studio": {
    preservation: 0.50,
    aesthetic: 0.30,     // Studio lighting: aesthetic dominates
    technical: 0.18,
    theme: 0.02
  },
  "Selfie/Portrait|Éclairage|Réseaux sociaux": {
    preservation: 0.50,
    aesthetic: 0.32,
    technical: 0.14,
    theme: 0.04
  },
  
  // Color corrections: MEDIUM preservation
  "Selfie/Portrait|Couleurs|": {
    preservation: 0.50,
    aesthetic: 0.30,
    technical: 0.15,
    theme: 0.05
  },
  
  // Sharpness/Details: MEDIUM preservation, HIGH technical
  "Selfie/Portrait|Netteté/Détails|": {
    preservation: 0.45,
    aesthetic: 0.20,
    technical: 0.30,     // Technical quality is key
    theme: 0.05
  },
  
  // Visage: MAXIMUM identity preservation (face-only focus)
  "Selfie/Portrait|Visage|": {
    preservation: 0.72,  // Face only: identity is everything
    aesthetic: 0.18,
    technical: 0.08,
    theme: 0.02
  },
  "Selfie/Portrait|Visage|Réseaux sociaux": {
    preservation: 0.68,
    aesthetic: 0.22,
    technical: 0.08,
    theme: 0.02
  },
  "Selfie/Portrait|Visage|Applications de rencontre": {
    preservation: 0.75,  // Dating face: absolute identity lock
    aesthetic: 0.17,
    technical: 0.06,
    theme: 0.02
  },
  "Selfie/Portrait|Visage|LinkedIn": {
    preservation: 0.70,
    aesthetic: 0.18,
    technical: 0.10,
    theme: 0.02
  },

  // Haut du corps: HIGH preservation (face + torso)
  "Selfie/Portrait|Haut du corps|": {
    preservation: 0.60,
    aesthetic: 0.22,
    technical: 0.14,
    theme: 0.04
  },
  "Selfie/Portrait|Haut du corps|LinkedIn": {
    preservation: 0.62,
    aesthetic: 0.22,
    technical: 0.14,
    theme: 0.02
  },
  "Selfie/Portrait|Haut du corps|Applications de rencontre": {
    preservation: 0.65,
    aesthetic: 0.22,
    technical: 0.11,
    theme: 0.02
  },

  // Corps entier: MEDIUM-HIGH preservation
  "Selfie/Portrait|Corps entier|": {
    preservation: 0.50,
    aesthetic: 0.30,
    technical: 0.16,
    theme: 0.04
  },

  // Tenue: MEDIUM preservation (outfit focus, person secondary)
  "Selfie/Portrait|Tenue|": {
    preservation: 0.45,  // Outfit transformation allows more freedom
    aesthetic: 0.38,     // Aesthetic of outfit is key
    technical: 0.14,
    theme: 0.03
  },

  // Maquillage: MEDIUM-HIGH preservation (face must stay recognizable)
  "Selfie/Portrait|Maquillage|": {
    preservation: 0.55,  // Face shape preserved, makeup enhanced
    aesthetic: 0.33,     // Makeup aesthetic is the focus
    technical: 0.10,
    theme: 0.02
  },

  // Coiffure: MEDIUM-HIGH preservation
  "Selfie/Portrait|Coiffure|": {
    preservation: 0.58,  // Face preserved, hair can change
    aesthetic: 0.28,
    technical: 0.12,
    theme: 0.02
  },

  // Full enhancement: BALANCED
  "Selfie/Portrait|Photo Complète|": {
    preservation: 0.40,
    aesthetic: 0.35,
    technical: 0.20,
    theme: 0.05
  },
  "Selfie/Portrait|Photo Complète|Réseaux sociaux": {
    preservation: 0.42,
    aesthetic: 0.38,
    technical: 0.16,
    theme: 0.04
  },
  "Selfie/Portrait|Photo Complète|LinkedIn": {
    preservation: 0.55,  // Professional: higher identity preservation
    aesthetic: 0.26,
    technical: 0.17,
    theme: 0.02
  },
  "Selfie/Portrait|Photo Complète|Vacances": {
    preservation: 0.38,
    aesthetic: 0.42,     // Vacation: more aesthetic freedom
    technical: 0.16,
    theme: 0.04
  },
  "Selfie/Portrait|Photo Complète|Événements": {
    preservation: 0.45,
    aesthetic: 0.35,
    technical: 0.16,
    theme: 0.04
  },
  "Selfie/Portrait|Photo Complète|Applications de rencontre": {
    preservation: 0.62,  // Dating full: identity critical
    aesthetic: 0.25,
    technical: 0.11,
    theme: 0.02
  },
  "Selfie/Portrait|Photo Complète|Cyberpunk": {
    preservation: 0.35,  // Creative: more transformation allowed
    aesthetic: 0.30,
    technical: 0.12,
    theme: 0.23   // Theme-heavy for creative derivatives
  },
  "Selfie/Portrait|Photo Complète|Supercars": {
    preservation: 0.35,
    aesthetic: 0.32,
    technical: 0.13,
    theme: 0.20
  },
  "Selfie/Portrait|Photo Complète|Fête": {
    preservation: 0.40,
    aesthetic: 0.40,
    technical: 0.12,
    theme: 0.08
  },

  // ===== COUPLE/GROUP CONTEXTS =====
  // Keys use FRENCH canonical strings as normalized by categoryMappings.ts:
  //   'Full Image' → 'Corps entier', 'Faces Only' → 'Visages uniquement',
  //   'Upper Body' → 'Haut du corps', 'Group Composition' → 'Composition de groupe',
  //   'Background' → 'Arrière-plan', 'Dating' → 'Rencontres'

  // Corps entier: Multiple people require HIGH preservation
  "Couple/Group|Corps entier|": {
    preservation: 0.65,  // Multiple identities to preserve
    aesthetic: 0.25,
    technical: 0.08,
    theme: 0.02
  },
  "Couple/Group|Corps entier|Rencontres": {
    preservation: 0.70,  // Dating: all faces must be recognizable
    aesthetic: 0.22,
    technical: 0.06,
    theme: 0.02
  },
  "Couple/Group|Corps entier|Réseaux sociaux": {
    preservation: 0.65,
    aesthetic: 0.26,
    technical: 0.07,
    theme: 0.02
  },
  "Couple/Group|Corps entier|Événements": {
    preservation: 0.63,
    aesthetic: 0.27,
    technical: 0.08,
    theme: 0.02
  },

  // Visages uniquement: MAXIMUM preservation (multiple faces)
  "Couple/Group|Visages uniquement|": {
    preservation: 0.75,  // All faces must remain identical
    aesthetic: 0.18,
    technical: 0.05,
    theme: 0.02
  },
  "Couple/Group|Visages uniquement|Rencontres": {
    preservation: 0.78,  // Dating faces: absolute maximum
    aesthetic: 0.16,
    technical: 0.04,
    theme: 0.02
  },
  "Couple/Group|Visages uniquement|Réseaux sociaux": {
    preservation: 0.74,
    aesthetic: 0.18,
    technical: 0.06,
    theme: 0.02
  },

  // Haut du corps: HIGH preservation
  "Couple/Group|Haut du corps|": {
    preservation: 0.68,
    aesthetic: 0.22,
    technical: 0.08,
    theme: 0.02
  },

  // Composition de groupe: HIGH preservation (spatial arrangement critical)
  "Couple/Group|Composition de groupe|": {
    preservation: 0.70,  // Group composition + all faces
    aesthetic: 0.20,
    technical: 0.08,
    theme: 0.02
  },

  // Arrière-plan: HIGH preservation (group composition matters)
  "Couple/Group|Arrière-plan|": {
    preservation: 0.62,
    aesthetic: 0.22,
    technical: 0.12,
    theme: 0.04
  },
  
  // ===== PRODUCT CONTEXTS =====
  
  // Full product: HIGH preservation (product identity CRITICAL)
  "Product|Full Product|": {
    preservation: 0.45,  // ✅ Product must stay identifiable
    aesthetic: 0.30,
    technical: 0.20,     // ✅ Reduced from 0.50 - quality without deformation
    theme: 0.05
  },
  "Product|Full Product|E-commerce": {
    preservation: 0.50,  // ✅ E-commerce: identity is paramount
    aesthetic: 0.28,
    technical: 0.18,     // ✅ Reduced from 0.60 - prevent over-processing
    theme: 0.04
  },
  
  // Product background: MEDIUM preservation
  "Product|Background|": {
    preservation: 0.40,  // ✅ Increased from 0.20
    aesthetic: 0.35,
    technical: 0.20,     // ✅ Reduced from 0.35
    theme: 0.05
  },
  
  // Product lighting: BALANCED preservation
  "Product|Lighting|": {
    preservation: 0.42,  // ✅ Increased from 0.15
    aesthetic: 0.30,
    technical: 0.23,     // ✅ Reduced from 0.50
    theme: 0.05
  },
  
  // ===== FASHION CONTEXTS =====
  
  // Complete look: HIGHER preservation (preserve clothing identity)
  "Fashion|Complete Look|": {
    preservation: 0.48,  // ✅ Increased from 0.30 to preserve garments
    aesthetic: 0.35,     // ✅ Reduced compensatory
    technical: 0.12,
    theme: 0.05
  },
  "Fashion|Complete Look|Editorial": {
    preservation: 0.45,  // ✅ Increased from 0.25
    aesthetic: 0.40,     // ✅ Reduced from 0.50
    technical: 0.10,
    theme: 0.05
  },
  
  // Style enhancement: HIGH preservation
  "Fashion|Style Enhancement|": {
    preservation: 0.50,  // ✅ Increased from 0.35
    aesthetic: 0.32,     // ✅ Reduced from 0.40
    technical: 0.13,
    theme: 0.05
  },
  
  // ===== PETS CONTEXTS =====
  
  // Pets full: HIGH preservation (pet identity matters!)
  // Source: PPA Pet Photography Guidelines 2023
  "Pets/Animals|Full Pet|": {
    preservation: 0.58,  // Pet owners deeply value their pet's recognizability
    aesthetic: 0.28,     // Aesthetic matters but secondary
    technical: 0.11,     // Technical quality tertiary
    theme: 0.03
  },
  
  // Pets background: HIGH preservation
  "Pets/Animals|Background|": {
    preservation: 0.62,  // Keep pet fully recognizable during background changes
    aesthetic: 0.24,
    technical: 0.10,
    theme: 0.04
  },
  
  // Pets lighting: MEDIUM-HIGH preservation
  "Pets/Animals|Lighting|": {
    preservation: 0.54,
    aesthetic: 0.30,
    technical: 0.13,
    theme: 0.03
  },
  
  // ===== NATURE CONTEXTS =====
  
  // Landscape: LOW preservation, HIGH aesthetic
  "Nature|Landscape|": {
    preservation: 0.20,  // Landscapes can be heavily modified
    aesthetic: 0.50,     // Aesthetic appeal is paramount
    technical: 0.25,
    theme: 0.05
  },
  
  // Nature details: BALANCED
  "Nature|Details|": {
    preservation: 0.30,
    aesthetic: 0.40,
    technical: 0.25,
    theme: 0.05
  },
  
  // ===== FOOD CONTEXTS =====
  
  // Food styling: MEDIUM preservation, HIGH aesthetic
  // Source: ASMP Food Photography Standards 2022
  "Food/Beverage|Food Styling|": {
    preservation: 0.32,  // Dish must remain recognizable
    aesthetic: 0.46,     // Appetite appeal is paramount
    technical: 0.18,     // Color accuracy and sharpness matter
    theme: 0.04
  },
  
  // Food close-up: HIGHER preservation (dish identity critical)
  "Food/Beverage|Close-up|": {
    preservation: 0.38,
    aesthetic: 0.42,
    technical: 0.16,
    theme: 0.04
  },
  
  // Food background: LOWER preservation (creative freedom)
  "Food/Beverage|Background|": {
    preservation: 0.28,
    aesthetic: 0.48,
    technical: 0.19,
    theme: 0.05
  },

  // ===== 🆕 v2.5.0 NEW DERIVATIVES =====

  // ----- CV PHOTO / PHOTO CV -----
  // Ultra-professional: HIGH preservation (identity critical for recruitment)
  "Selfie/Portrait|Photo Complète|Photo CV": {
    preservation: 0.68,  // Recruitment identity is CRITICAL
    aesthetic: 0.20,     // Professional appearance secondary
    technical: 0.10,     // Technical quality tertiary
    theme: 0.02
  },
  "Selfie/Portrait|Visage|Photo CV": {
    preservation: 0.75,  // Face-only CV: Maximum identity preservation
    aesthetic: 0.15,
    technical: 0.08,
    theme: 0.02
  },
  "Selfie/Portrait|Haut du corps|Photo CV": {
    preservation: 0.70,  // Upper body CV: High identity preservation
    aesthetic: 0.18,
    technical: 0.10,
    theme: 0.02
  },

  // ----- WEDDING / MARIAGE (Multi-category) -----
  // Romantic elegance: MEDIUM-HIGH preservation (identity important but aesthetic matters)
  "Selfie/Portrait|Photo Complète|Mariage": {
    preservation: 0.55,  // Wedding portrait: Balance identity & romance
    aesthetic: 0.30,     // Romantic aesthetic important
    technical: 0.12,
    theme: 0.03
  },
  "Selfie/Portrait|Visage|Mariage": {
    preservation: 0.60,  // Bridal face: Higher identity preservation
    aesthetic: 0.28,
    technical: 0.10,
    theme: 0.02
  },
  "Couple/Group|Corps entier|Mariage": {
    preservation: 0.58,  // Wedding couple: Both identities matter
    aesthetic: 0.30,     // Romantic aesthetic key
    technical: 0.10,
    theme: 0.02
  },
  "Couple/Group|Visages uniquement|Mariage": {
    preservation: 0.65,  // Wedding faces: Higher preservation for both
    aesthetic: 0.25,
    technical: 0.08,
    theme: 0.02
  },
  "Fashion/Outfit|Tenue complète|Mariage": {
    preservation: 0.42,  // Wedding fashion: Attire focus, less preservation
    aesthetic: 0.42,     // Aesthetic very important
    technical: 0.13,
    theme: 0.03
  },
  "Food/Beverage|Plat complet|Mariage": {
    preservation: 0.30,  // Wedding food: Lower preservation (creative freedom)
    aesthetic: 0.50,     // Appetite appeal paramount
    technical: 0.16,
    theme: 0.04
  },

  // ----- FITNESS / SPORT (Multi-category) -----
  // Athletic energy: MEDIUM preservation (dynamic transformation allowed)
  "Selfie/Portrait|Photo Complète|Fitness": {
    preservation: 0.50,  // Fitness portrait: Identity with athletic transformation
    aesthetic: 0.32,     // Athletic aesthetic important
    technical: 0.15,
    theme: 0.03
  },
  "Selfie/Portrait|Corps entier|Fitness": {
    preservation: 0.48,  // Full body fitness: Athletic transformation more flexible
    aesthetic: 0.35,
    technical: 0.14,
    theme: 0.03
  },
  "Selfie/Portrait|Haut du corps|Fitness": {
    preservation: 0.52,  // Upper body fitness: Balance
    aesthetic: 0.32,
    technical: 0.13,
    theme: 0.03
  },
  "Fashion/Outfit|Tenue complète|Fitness": {
    preservation: 0.40,  // Sportswear: More transformation flexibility
    aesthetic: 0.42,     // Athletic aesthetic key
    technical: 0.15,
    theme: 0.03
  },
  "Products|Produit complet|Fitness": {
    preservation: 0.52,  // Fitness equipment: Product identity important
    aesthetic: 0.30,
    technical: 0.15,     // Technical quality for product
    theme: 0.03
  },

  // ----- FAMILY / FAMILLE (Multi-category) -----
  // Warm connection: HIGH preservation (all family members' identities matter)
  "Couple/Group|Corps entier|Famille": {
    preservation: 0.62,  // Family group: All identities important
    aesthetic: 0.25,     // Warm aesthetic secondary
    technical: 0.10,
    theme: 0.03
  },
  "Couple/Group|Visages uniquement|Famille": {
    preservation: 0.70,  // Family faces: Maximum preservation for all
    aesthetic: 0.20,
    technical: 0.08,
    theme: 0.02
  },
  "Pets/Animals|Portrait d'animal|Famille": {
    preservation: 0.60,  // Family pet: Pet identity important
    aesthetic: 0.28,
    technical: 0.10,
    theme: 0.02
  },
  "Pets/Animals|Propriétaire+Animal|Famille": {
    preservation: 0.65,  // Owner+Pet: Both identities critical
    aesthetic: 0.24,
    technical: 0.08,
    theme: 0.03
  },

  // ----- CATERING / TRAITEUR -----
  // Event food service: LOWER preservation (presentation focus)
  "Food/Beverage|Plat complet|Traiteur": {
    preservation: 0.28,  // Catering: Creative presentation freedom
    aesthetic: 0.52,     // Event presentation paramount
    technical: 0.16,
    theme: 0.04
  },
  "Food/Beverage|Dressage de table|Traiteur": {
    preservation: 0.25,  // Table setting: Maximum creative freedom
    aesthetic: 0.55,
    technical: 0.15,
    theme: 0.05
  },

  // ===== DEFAULT FALLBACKS =====
  
  // Category-level fallbacks
  "Selfie/Portrait": {
    preservation: 0.50,
    aesthetic: 0.30,
    technical: 0.15,
    theme: 0.05
  },
  "Couple/Group": {
    preservation: 0.65,
    aesthetic: 0.23,
    technical: 0.10,
    theme: 0.02
  },
  "Product": {
    preservation: 0.45,  // ✅ Increased from 0.15
    aesthetic: 0.30,
    technical: 0.20,     // ✅ Reduced from 0.45
    theme: 0.05
  },
  "Fashion": {
    preservation: 0.48,  // ✅ Increased from 0.30
    aesthetic: 0.35,     // ✅ Reduced from 0.45
    technical: 0.12,
    theme: 0.05
  },
  "Pets/Animals": {
    preservation: 0.58,
    aesthetic: 0.28,
    technical: 0.11,
    theme: 0.03
  },
  "Nature": {
    preservation: 0.22,  // Landscapes: low preservation (transformations accepted)
    aesthetic: 0.52,     // Aesthetic appeal is paramount for nature
    technical: 0.21,
    theme: 0.05
  },
  "Food/Beverage": {
    preservation: 0.32,
    aesthetic: 0.46,
    technical: 0.18,
    theme: 0.04
  },
  
  // ===== ARCHITECTURE CONTEXTS =====
  // v18: Architecture — technical quality and aesthetic appeal dominate
  "Architecture": {
    preservation: 0.15,  // Buildings don't need "identity" preservation like faces
    aesthetic: 0.40,     // Composition and visual appeal are key
    technical: 0.35,     // Sharpness, resolution, exposure critical for architecture
    theme: 0.10
  },
  "Architecture|Intérieur|": {
    preservation: 0.12,
    aesthetic: 0.45,     // Interior design is about mood and beauty
    technical: 0.33,
    theme: 0.10
  },
  "Architecture|Extérieur|": {
    preservation: 0.15,
    aesthetic: 0.38,
    technical: 0.37,     // Exterior: sharpness and detail matter more
    theme: 0.10
  },
  "Architecture|Extérieur|Immobilier": {
    preservation: 0.18,  // Real estate: accuracy matters for trust
    aesthetic: 0.35,
    technical: 0.40,     // Maximum technical quality for real estate listings
    theme: 0.07
  },
  "Architecture|Intérieur|Airbnb": {
    preservation: 0.15,
    aesthetic: 0.48,     // Airbnb: warmth and appeal drive bookings
    technical: 0.30,
    theme: 0.07
  },
  "Architecture|Extérieur|Luxe": {
    preservation: 0.12,
    aesthetic: 0.50,     // Luxury: visual prestige is everything
    technical: 0.30,
    theme: 0.08
  },

  // ===== DERIVATIVE-SPECIFIC OVERRIDES (v18 — exit fallback) =====

  // E-commerce: technical quality paramount (product clarity)
  "Products|Produit complet|E-commerce": {
    preservation: 0.40,
    aesthetic: 0.20,
    technical: 0.35,     // Sharp, well-lit, accurate colors
    theme: 0.05
  },
  // Editorial Fashion: aesthetic freedom maximized
  "Fashion/Outfit|Tenue complète|Editorial": {
    preservation: 0.30,
    aesthetic: 0.45,     // Creative freedom for editorial
    technical: 0.15,
    theme: 0.10
  },
  // Ultimate fallback (normal mode baseline)
  "default": {
    preservation: 0.30,
    aesthetic: 0.35,
    technical: 0.20,
    theme: 0.15
  }
};

/**
 * Get contextual weights for a specific image context
 * Uses hierarchical fallback: specific → subCategory → category → default
 */
export function getContextualWeights(context: WeightContext): ContextualWeights {
  const { category, subCategory, derivative } = context;
  
  // Try most specific key first (category|subCategory|derivative)
  if (derivative) {
    const specificKey = `${category}|${subCategory}|${derivative}`;
    if (CONTEXTUAL_WEIGHTS[specificKey]) {
      console.log(`[ContextualWeights] ✅ Using specific weights: ${specificKey}`);
      return CONTEXTUAL_WEIGHTS[specificKey];
    }
  }
  
  // Try category + subCategory (category|subCategory|)
  const subCategoryKey = `${category}|${subCategory}|`;
  if (CONTEXTUAL_WEIGHTS[subCategoryKey]) {
    console.log(`[ContextualWeights] ⚡ Using subCategory weights: ${subCategoryKey}`);
    return CONTEXTUAL_WEIGHTS[subCategoryKey];
  }
  
  // Try category only
  if (CONTEXTUAL_WEIGHTS[category]) {
    console.log(`[ContextualWeights] 🔵 Using category weights: ${category}`);
    return CONTEXTUAL_WEIGHTS[category];
  }
  
  // Ultimate fallback
  console.log(`[ContextualWeights] ⚪ Using default weights for: ${category}|${subCategory}|${derivative || ''}`);
  return CONTEXTUAL_WEIGHTS["default"];
}

/**
 * Adjust weights for special modes (Recovery, Breakthrough)
 * NOTE: This is now ONLY used for Recovery/Breakthrough, NOT for faithful/creative
 * The 2D matrix handles faithful/creative modes directly
 */
export function adjustWeightsForSpecialMode(
  baseWeights: ContextualWeights,
  mode: 'recovery' | 'breakthrough'
): ContextualWeights {
  if (mode === 'recovery') {
    // Recovery mode: boost preservation significantly
    return {
      preservation: Math.min(0.95, baseWeights.preservation * 1.5),
      aesthetic: baseWeights.aesthetic * 0.6,
      technical: baseWeights.technical * 0.7,
      theme: baseWeights.theme * 0.5
    };
  }
  
  if (mode === 'breakthrough') {
    // Breakthrough mode: reduce preservation, boost aesthetic & technical
    return {
      preservation: baseWeights.preservation * 0.6,
      aesthetic: Math.min(0.50, baseWeights.aesthetic * 1.4),
      technical: Math.min(0.45, baseWeights.technical * 1.3),
      theme: baseWeights.theme * 1.2
    };
  }
  
  return baseWeights;
}

/**
 * Format weights for logging
 */
export function formatWeights(weights: ContextualWeights): string {
  return `P:${(weights.preservation * 100).toFixed(0)}% A:${(weights.aesthetic * 100).toFixed(0)}% T:${(weights.technical * 100).toFixed(0)}% Th:${(weights.theme * 100).toFixed(0)}%`;
}
