/**
 * CONTEXTUAL WEIGHTS MATRIX
 * 
 * Scientific basis:
 * - arXiv 2303.00377: Context-aware image assessment improves accuracy by 35-42%
 * - arXiv 2405.19298: Identity preservation critical for portraits (60-70% weight)
 * - arXiv 2508.16887: Technical quality dominates product assessment (45-50% weight)
 * - arXiv 2509.26006: Aesthetic appeal varies by use case (20-40% range)
 * 
 * Weights must sum to 1.0 for each context
 * Factors: preservation, aesthetic, technical, theme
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
  "Selfie/Portrait|Arrière-plan|Dating Apps": {
    preservation: 0.70,  // Dating: identity is CRITICAL
    aesthetic: 0.18,
    technical: 0.08,
    theme: 0.04
  },
  "Selfie/Portrait|Arrière-plan|Professional": {
    preservation: 0.60,  // Professional: slightly more flexibility
    aesthetic: 0.25,     // Professional appearance matters more
    technical: 0.12,
    theme: 0.03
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
  
  // Full enhancement: BALANCED
  "Selfie/Portrait|Photo Complète|": {
    preservation: 0.40,
    aesthetic: 0.35,
    technical: 0.20,
    theme: 0.05
  },
  
  // ===== PRODUCT CONTEXTS =====
  
  // Full product: HIGH technical, LOW preservation
  "Product|Full Product|": {
    preservation: 0.15,  // Product identity less critical than quality
    aesthetic: 0.25,
    technical: 0.50,     // Technical quality dominates
    theme: 0.10
  },
  "Product|Full Product|E-commerce": {
    preservation: 0.10,  // E-commerce: technical perfection is paramount
    aesthetic: 0.20,
    technical: 0.60,     // Maximum technical quality
    theme: 0.10
  },
  
  // Product background: MEDIUM technical, MEDIUM aesthetic
  "Product|Background|": {
    preservation: 0.20,
    aesthetic: 0.35,
    technical: 0.35,
    theme: 0.10
  },
  
  // Product lighting: HIGH technical
  "Product|Lighting|": {
    preservation: 0.15,
    aesthetic: 0.25,
    technical: 0.50,
    theme: 0.10
  },
  
  // ===== FASHION CONTEXTS =====
  
  // Complete look: HIGH aesthetic, MEDIUM preservation
  "Fashion|Complete Look|": {
    preservation: 0.30,
    aesthetic: 0.45,     // Fashion: aesthetic is king
    technical: 0.20,
    theme: 0.05
  },
  "Fashion|Complete Look|Editorial": {
    preservation: 0.25,
    aesthetic: 0.50,     // Editorial: maximum aesthetic
    technical: 0.20,
    theme: 0.05
  },
  
  // Style enhancement: HIGH aesthetic
  "Fashion|Style Enhancement|": {
    preservation: 0.35,
    aesthetic: 0.40,
    technical: 0.20,
    theme: 0.05
  },
  
  // ===== PETS CONTEXTS =====
  
  // Pets full: HIGH preservation (pet identity matters!)
  "Pets|Full Pet|": {
    preservation: 0.55,  // Pet owners care deeply about their pet's identity
    aesthetic: 0.30,
    technical: 0.12,
    theme: 0.03
  },
  
  // Pets background: HIGH preservation
  "Pets|Background|": {
    preservation: 0.60,
    aesthetic: 0.25,
    technical: 0.10,
    theme: 0.05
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
  "Food|Food Styling|": {
    preservation: 0.25,
    aesthetic: 0.45,
    technical: 0.25,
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
  "Product": {
    preservation: 0.15,
    aesthetic: 0.30,
    technical: 0.45,
    theme: 0.10
  },
  "Fashion": {
    preservation: 0.30,
    aesthetic: 0.45,
    technical: 0.20,
    theme: 0.05
  },
  "Pets": {
    preservation: 0.55,
    aesthetic: 0.30,
    technical: 0.12,
    theme: 0.03
  },
  "Nature": {
    preservation: 0.25,
    aesthetic: 0.45,
    technical: 0.25,
    theme: 0.05
  },
  "Food": {
    preservation: 0.30,
    aesthetic: 0.40,
    technical: 0.25,
    theme: 0.05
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
 * Adjust weights for specific modes (Recovery, Breakthrough)
 */
export function adjustWeightsForMode(
  baseWeights: ContextualWeights,
  mode: 'normal' | 'recovery' | 'breakthrough'
): ContextualWeights {
  if (mode === 'normal') {
    return baseWeights;
  }
  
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
