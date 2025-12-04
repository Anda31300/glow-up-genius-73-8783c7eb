/**
 * WEIGHT GENERATOR - Phase 1: 2D Matrix System
 *
 * This file generates a 2D matrix of contextual weights for all combinations of:
 * - Category (7 types: Selfie/Portrait, Couple/Group, Product, Fashion, Pets/Animals, Nature, Food/Beverage)
 * - SubCategory (~33 types)
 * - Derivative (~45 types)
 * - RenderMode (2 types: creative, faithful)
 * - IntensityMode (3 types: subtle, balanced, intense)
 *
 * Total entries: ~512 pre-calculated weight profiles
 *
 * Scientific rationale: Empirical best practices with planned A/B testing refinement
 *
 * 🔄 DEPLOY TIMESTAMP: 1763914367 - CRITICAL FIX: Math.max(0) clamp to prevent negative weights
 */

import { ContextualWeights } from "./contextualWeights.ts";

export type RenderMode = 'creative' | 'faithful';
export type IntensityMode = 'subtle' | 'balanced' | 'intense';

export interface BaseProfile {
  category: string;
  renderMode: RenderMode;
  intensityMode: IntensityMode;
  weights: ContextualWeights;
}

// ============= THEME RELEVANCE MATRICES (Phase 1.1 - Scientific Enhancement) =============

/**
 * 🔬 THEME RELEVANCE BY CATEGORY
 * Scientific basis: Semantic coherence impact on aesthetic perception
 * Source: ScienceDirect 2024 - Semantic and style-based aesthetic assessment
 * Research shows context-aware assessment improves accuracy by 35-42%
 */
const THEME_RELEVANCE_BY_CATEGORY: Record<string, number> = {
  // HIGH RELEVANCE (12-15%) - Semantic coherence CRITICAL
  'Nature': 0.15,           // Landscape/season/weather coherence essential
  'Food/Beverage': 0.13,    // Culinary ambiance/table context important
  'Product': 0.12,          // Branding/e-commerce/usage coherence
  'Creative Art': 0.14,     // Artistic coherence/medium crucial

  // MEDIUM RELEVANCE (8-10%) - Context relevant
  'Fashion': 0.10,          // Style/theme coherence
  'Selfie/Portrait': 0.08,  // Social/usage context
  'Couple/Group': 0.08,     // Event context
  'Pets/Animals': 0.08,     // Natural environment appropriateness
  'Architecture': 0.09,     // Urban/rural context coherence
  'Events': 0.09,           // Event/ambiance coherence

  // LOW RELEVANCE (5-7%) - Context secondary
  'Sports/Fitness': 0.06,   // Action takes precedence over context
  'Ads/Marketing': 0.07,    // Message takes precedence over theme

  // Fallback
  'Other': 0.05
};

/**
 * 🔬 THEME RELEVANCE BY DERIVATIVE (usage context)
 * Use cases where thematic coherence is paramount
 */
const THEME_RELEVANCE_BY_DERIVATIVE: Record<string, number> = {
  // VERY HIGH (15%+) - Theme DECISIVE
  'Editorial': 0.18,        // Magazine/fashion: theme storytelling crucial
  'Fine Art': 0.17,         // Artistic coherence absolute
  'Wallpaper': 0.16,        // Ambiance/mood main criterion

  // HIGH (12-15%) - Theme IMPORTANT
  'Restaurant Menu': 0.15,  // Culinary/ambiance coherence
  'Vacation': 0.14,         // Destination/travel ambiance
  'Vacances': 0.14,         // FR
  'Vacaciones': 0.14,       // ES
  'Urlaub': 0.14,           // DE
  'Férias': 0.14,           // PT
  'Vacanza': 0.14,          // IT
  'Wedding': 0.13,          // Romantic event coherence
  'E-commerce': 0.12,       // Product/sales context coherence

  // MEDIUM (8-11%) - Theme RELEVANT
  'Social Media': 0.11,     // Viral/trend theme
  'Instagram': 0.11,        // Feed aesthetic coherence
  'Travel Blog': 0.10,      // Destination coherence
  'Professional': 0.09,     // Business context appropriateness
  'Fashion Blog': 0.10,     // Style coherence

  // LOW (5-7%) - Theme SECONDARY
  'Dating Apps': 0.07,      // Authenticity > theme
  'LinkedIn': 0.06,         // Professionalism > theme
  'Profile Picture': 0.06,  // Identity > theme

  // Fallback
  'default': 0.05
};

/**
 * 🔬 Get contextualized theme weight
 * Returns MAXIMUM of category and derivative relevance
 * (Most demanding context dictates theme importance)
 */
export function getContextualThemeWeight(
  category: string,
  derivative?: string
): number {
  const categoryTheme = THEME_RELEVANCE_BY_CATEGORY[category] || 0.05;
  const derivativeTheme = derivative
    ? (THEME_RELEVANCE_BY_DERIVATIVE[derivative] || 0.05)
    : 0.05;

  // Take MAXIMUM (most demanding context dictates)
  const maxTheme = Math.max(categoryTheme, derivativeTheme);

  console.log(`[ThemeWeight] 📊 Category "${category}": ${(categoryTheme*100).toFixed(0)}%, Derivative "${derivative || 'none'}": ${(derivativeTheme*100).toFixed(0)}% → Using MAX: ${(maxTheme*100).toFixed(0)}%`);

  return maxTheme;
}

// ============= STEVENS' POWER LAW (Phase 1.2 - Scientific Enhancement) =============

/**
 * 🔬 STEVENS' POWER LAW: Perceptual intensity mapping
 * Maps physical intensity levels to perceptual equivalents
 *
 * Scientific basis: Stevens' Power Law for visual brightness (n ≈ 0.33)
 * Formula: ψ(I) = k × I^n
 * - ψ(I) = perceived magnitude
 * - I = physical intensity
 * - n ≈ 0.33 for brightness (compression)
 *
 * Sources:
 * - Stevens, S. S. (1957). "On the psychophysical law"
 * - Wikipedia: https://en.wikipedia.org/wiki/Stevens's_power_law
 */
function getPerceptualIntensityFactor(intensityMode: IntensityMode): number {
  const STEVENS_EXPONENT = 0.33; // Empirical value for brightness perception

  const physicalLevels = {
    subtle: 0.30,    // 30% physical intensity
    balanced: 0.65,  // 65% physical intensity
    intense: 1.00    // 100% physical intensity
  };

  // Apply Stevens' Power Law: perceptual = physical^0.33
  const perceptual = Math.pow(physicalLevels[intensityMode], STEVENS_EXPONENT);

  // Results:
  // subtle:   0.30^0.33 ≈ 0.669 (67%)
  // balanced: 0.65^0.33 ≈ 0.867 (87%)
  // intense:  1.00^0.33 = 1.000 (100%)
  // Progression: +20pp then +13pp (non-linear, decreasing delta)

  console.log(`[Stevens] ${intensityMode}: physical=${(physicalLevels[intensityMode]*100).toFixed(0)}% → perceptual=${(perceptual*100).toFixed(1)}%`);

  return perceptual;
}

/**
 * 🔬 Calculate weights using Stevens' perceptual progression
 * Applies non-linear progression from subtle → balanced → intense
 *
 * @param basePreservation - Maximum preservation (at subtle intensity)
 * @param baseAesthetic - Minimum aesthetic (at subtle intensity)
 * @param baseTechnical - Technical weight (stays relatively stable)
 * @param baseTheme - Theme weight (stays stable)
 * @param intensityFactor - Perceptual intensity from Stevens (0.669-1.000)
 * @returns Normalized contextual weights
 */
function calculateStevensWeights(params: {
  basePreservation: number;
  baseAesthetic: number;
  baseTechnical: number;
  baseTheme: number;
  intensityFactor: number;  // 0.669 (subtle), 0.867 (balanced), 1.000 (intense)
}): ContextualWeights {
  const { basePreservation, baseAesthetic, baseTechnical, baseTheme, intensityFactor } = params;

  // Preservation DECREASES with intensity (inverse relationship)
  // At subtle (0.669): ~93% of base | At intense (1.0): 60% of base
  const preservation = basePreservation * (1.0 - intensityFactor * 0.40);

  // Aesthetic INCREASES with intensity (direct relationship)
  // At subtle (0.669): base + 13% | At intense (1.0): base + 67%
  const aesthetic = baseAesthetic * (1.0 + intensityFactor * 0.67);

  // Technical and theme stay relatively stable
  const technical = baseTechnical;
  const theme = baseTheme;

  // Normalize to sum = 1.0
  const sum = preservation + aesthetic + technical + theme;

  return {
    preservation: preservation / sum,
    aesthetic: aesthetic / sum,
    technical: technical / sum,
    theme: theme / sum
  };
}

/**
 * 🔬 HELPER: Generate 3 intensity profiles using Stevens progression
 * Creates subtle, balanced, intense variants for a given category
 */
function generateStevensProfiles(
  category: string,
  renderMode: RenderMode,
  basePreservation: number,
  baseAesthetic: number,
  baseTechnical: number,
  baseTheme: number
): BaseProfile[] {
  const modes: IntensityMode[] = ['subtle', 'balanced', 'intense'];
  return modes.map(intensityMode => ({
    category,
    renderMode,
    intensityMode,
    weights: calculateStevensWeights({
      basePreservation,
      baseAesthetic,
      baseTechnical,
      baseTheme,
      intensityFactor: getPerceptualIntensityFactor(intensityMode)
    })
  }));
}

// ============= 42 BASE PROFILES (7 categories × 3 intensities × 2 render modes) =============

/**
 * BASE PROFILES - CREATIVE MODE
 * Creative mode prioritizes aesthetic appeal and allows more transformations
 *
 * 🔬 PHASE 1.2: Now uses Stevens' Power Law for perceptual progression
 */
const CREATIVE_BASE_PROFILES: BaseProfile[] = [
  // 🔬 PHASE 1.2: All profiles now use Stevens' Power Law for perceptual progression

  // SELFIE/PORTRAIT - Creative
  ...generateStevensProfiles('Selfie/Portrait', 'creative', 0.50, 0.30, 0.15, 0.05),

  // COUPLE/GROUP - Creative
  ...generateStevensProfiles('Couple/Group', 'creative', 0.55, 0.28, 0.14, 0.03),

  // PRODUCT - Creative
  ...generateStevensProfiles('Product', 'creative', 0.42, 0.30, 0.23, 0.05),

  // FASHION - Creative
  ...generateStevensProfiles('Fashion', 'creative', 0.40, 0.38, 0.17, 0.05),

  // PETS/ANIMALS - Creative
  ...generateStevensProfiles('Pets/Animals', 'creative', 0.52, 0.30, 0.15, 0.03),

  // NATURE - Creative
  ...generateStevensProfiles('Nature', 'creative', 0.15, 0.50, 0.30, 0.05),

  // FOOD/BEVERAGE - Creative
  ...generateStevensProfiles('Food/Beverage', 'creative', 0.32, 0.42, 0.21, 0.05),

  // CREATIVE ART - Creative
  ...generateStevensProfiles('Creative Art', 'creative', 0.12, 0.52, 0.29, 0.07),

  // ARCHITECTURE - Creative
  ...generateStevensProfiles('Architecture', 'creative', 0.36, 0.38, 0.20, 0.06),

  // EVENTS - Creative
  ...generateStevensProfiles('Events', 'creative', 0.52, 0.30, 0.13, 0.05),

  // SPORTS/FITNESS - Creative
  ...generateStevensProfiles('Sports/Fitness', 'creative', 0.42, 0.34, 0.20, 0.04),

  // ADS/MARKETING - Creative
  ...generateStevensProfiles('Ads/Marketing', 'creative', 0.32, 0.44, 0.18, 0.06),
];

/**
 * BASE PROFILES - FAITHFUL MODE
 * Faithful mode prioritizes subject preservation and fidelity
 *
 * 🔬 PHASE 1.2: Now uses Stevens' Power Law for perceptual progression
 */
const FAITHFUL_BASE_PROFILES: BaseProfile[] = [
  // 🔬 PHASE 1.2: All profiles now use Stevens' Power Law for perceptual progression

  // SELFIE/PORTRAIT - Faithful
  ...generateStevensProfiles('Selfie/Portrait', 'faithful', 0.70, 0.18, 0.09, 0.03),

  // COUPLE/GROUP - Faithful
  ...generateStevensProfiles('Couple/Group', 'faithful', 0.76, 0.14, 0.08, 0.02),

  // PRODUCT - Faithful
  ...generateStevensProfiles('Product', 'faithful', 0.54, 0.25, 0.17, 0.04),

  // FASHION - Faithful
  ...generateStevensProfiles('Fashion', 'faithful', 0.59, 0.24, 0.14, 0.03),

  // PETS/ANIMALS - Faithful
  ...generateStevensProfiles('Pets/Animals', 'faithful', 0.72, 0.18, 0.08, 0.02),

  // NATURE - Faithful
  ...generateStevensProfiles('Nature', 'faithful', 0.32, 0.42, 0.21, 0.05),

  // FOOD/BEVERAGE - Faithful
  ...generateStevensProfiles('Food/Beverage', 'faithful', 0.46, 0.34, 0.16, 0.04),

  // CREATIVE ART - Faithful
  ...generateStevensProfiles('Creative Art', 'faithful', 0.28, 0.45, 0.22, 0.05),

  // ARCHITECTURE - Faithful
  ...generateStevensProfiles('Architecture', 'faithful', 0.52, 0.28, 0.16, 0.04),

  // EVENTS - Faithful
  ...generateStevensProfiles('Events', 'faithful', 0.72, 0.18, 0.08, 0.02),

  // SPORTS/FITNESS - Faithful
  ...generateStevensProfiles('Sports/Fitness', 'faithful', 0.56, 0.24, 0.16, 0.04),

  // ADS/MARKETING - Faithful
  ...generateStevensProfiles('Ads/Marketing', 'faithful', 0.46, 0.34, 0.15, 0.05),
];

// ============= 78 MODULATION RULES =============

/**
 * SUBCATEGORY MODULATIONS (33 rules)
 * Apply to specific subcategories to fine-tune weights
 */
const SUBCATEGORY_MODULATIONS: Record<string, Partial<ContextualWeights>> = {
  // ========== SELFIE/PORTRAIT (7 sous-catégories) ==========
  'Full Image': { preservation: -0.03, aesthetic: 0.02 }, // Flexibilité globale + présentation
  'Image complète': { preservation: -0.03, aesthetic: 0.02 }, // FR
  'Face': { preservation: 0.10, technical: 0.02 }, // Visage = identité CRITIQUE + qualité
  'Visage': { preservation: 0.10, technical: 0.02 }, // FR
  'Upper Body': { preservation: 0.04, aesthetic: 0.02 }, // Identité importante + présentation
  'Haut du corps': { preservation: 0.04, aesthetic: 0.02 }, // FR
  'Full Body': { preservation: 0.03, aesthetic: 0.03 }, // Identité modérée + composition
  'Corps entier': { preservation: 0.03, aesthetic: 0.03 }, // FR
  'Outfit': { aesthetic: 0.04, preservation: 0.02 }, // Présentation vêtement + préserver sujet
  'Tenue': { aesthetic: 0.04, preservation: 0.02 }, // FR
  'Make-up': { aesthetic: 0.05, preservation: 0.03 }, // Présentation makeup + préserver features
  'Maquillage': { aesthetic: 0.05, preservation: 0.03 }, // FR
  'Hairstyle': { aesthetic: 0.04, technical: 0.02 }, // Présentation cheveux + définition
  'Coiffure': { aesthetic: 0.04, technical: 0.02 }, // FR

  // ========== COUPLE/GROUP (4 sous-catégories) ==========
  // 'Full Image' déjà défini ci-dessus
  'Faces Only': { preservation: 0.08 }, // Visages multiples = CRITIQUE
  'Visages uniquement': { preservation: 0.08 }, // FR
  // 'Upper Body' déjà défini ci-dessus
  'Group Composition': { preservation: 0.04, theme: 0.02 }, // Identités + cohérence groupe
  'Composition de groupe': { preservation: 0.04, theme: 0.02 }, // FR

  // ========== FASHION/OUTFIT (6 sous-catégories) ==========
  'Full Outfit': { preservation: 0.05, aesthetic: 0.03 }, // Identité garment + présentation
  'Tenue complète': { preservation: 0.05, aesthetic: 0.03 }, // FR
  'Upper': { preservation: 0.04, aesthetic: 0.04 }, // Haut = identité + style
  'Haut': { preservation: 0.04, aesthetic: 0.04 }, // FR
  'Lower': { preservation: 0.04, aesthetic: 0.04 }, // Bas = identité + style
  'Bas': { preservation: 0.04, aesthetic: 0.04 }, // FR
  'Flat Lay': { aesthetic: 0.06, preservation: -0.02 }, // Composition créative (mode créatif)
  'Accessories': { aesthetic: 0.06, technical: 0.02 }, // Mise en valeur + détails
  'Accessoires': { aesthetic: 0.06, technical: 0.02 }, // FR
  'Footwear': { preservation: 0.05, technical: 0.03 }, // Identité shoes + détails
  'Chaussures': { preservation: 0.05, technical: 0.03 }, // FR

  // ========== FOOD/BEVERAGE (6 sous-catégories) ==========
  'Full Dish': { preservation: 0.05, aesthetic: 0.04 }, // Identité plat + présentation
  'Plat complet': { preservation: 0.05, aesthetic: 0.04 }, // FR
  'Close-up': { technical: 0.03 }, // Macro = technical
  'Gros plan': { technical: 0.03 }, // FR
  'Drink': { aesthetic: 0.06, technical: 0.02 }, // Présentation boisson + clarté
  'Boisson': { aesthetic: 0.06, technical: 0.02 }, // FR
  'Dessert': { aesthetic: 0.07, preservation: 0.02 }, // Présentation forte + identité
  'Ingredients': { technical: 0.05, preservation: 0.03 }, // Qualité détails + fraîcheur
  'Ingrédients': { technical: 0.05, preservation: 0.03 }, // FR
  'Table Setting': { aesthetic: 0.06, theme: 0.02 }, // Composition + ambiance
  'Dressage de table': { aesthetic: 0.06, theme: 0.02 }, // FR

  // ========== PRODUCTS (4 sous-catégories) ==========
  'Full Product': { preservation: 0.07, technical: -0.02 }, // Identité + pas sur-qualité
  'Produit complet': { preservation: 0.07, technical: -0.02 }, // FR
  'Product Close-up': { technical: 0.05, preservation: 0.04 }, // Détails produit + identité
  'Packaging': { preservation: 0.06, technical: 0.04 }, // Identité emballage + lisibilité
  'Emballage': { preservation: 0.06, technical: 0.04 }, // FR
  'Lifestyle/In-use': { aesthetic: 0.05, preservation: 0.02 }, // Contexte + identité produit
  'Style de vie/Utilisation': { aesthetic: 0.05, preservation: 0.02 }, // FR

  // ========== PETS/ANIMALS (4 sous-catégories) ==========
  'Pet Portrait': { preservation: 0.09, aesthetic: 0.02 }, // Identité pet CRITIQUE + présentation
  'Portrait d\'animal': { preservation: 0.09, aesthetic: 0.02 }, // FR
  'Owner+Pet': { preservation: 0.07, theme: 0.02 }, // Double identité + connexion
  'Propriétaire+Animal': { preservation: 0.07, theme: 0.02 }, // FR
  'Action': { technical: 0.05, aesthetic: 0.03 }, // Freeze motion + composition
  'Breed Detail': { preservation: 0.10, technical: 0.03 }, // Caractéristiques race + détails
  'Détail de race': { preservation: 0.10, technical: 0.03 }, // FR

  // ========== CREATIVE ART (4 sous-catégories) ==========
  'Full Scene': { preservation: -0.05, aesthetic: 0.08 }, // Liberté créative maximale
  'Scène complète': { preservation: -0.05, aesthetic: 0.08 }, // FR
  'Detail': { technical: 0.06, aesthetic: 0.03 }, // Qualité détails + impact
  'Détail': { technical: 0.06, aesthetic: 0.03 }, // FR
  'Medium-specific': { theme: 0.04, aesthetic: 0.05 }, // Cohérence médium + créativité
  'Spécifique au médium': { theme: 0.04, aesthetic: 0.05 }, // FR
  'Texture': { technical: 0.05, aesthetic: 0.04 }, // Qualité texture + impact

  // ========== NATURE/LANDSCAPE (4 sous-catégories) ==========
  'Full View': { aesthetic: 0.06, preservation: -0.04 }, // Beauté paysage + liberté
  'Vue complète': { aesthetic: 0.06, preservation: -0.04 }, // FR
  'Landmark': { preservation: 0.04, aesthetic: 0.04 }, // Identité monument + beauté
  'Monument': { preservation: 0.04, aesthetic: 0.04 }, // FR
  'Scenic Detail': { technical: 0.05, aesthetic: 0.05 }, // Qualité + beauté détail
  'Détail pittoresque': { technical: 0.05, aesthetic: 0.05 }, // FR
  'Golden Hour': { aesthetic: 0.08, theme: 0.02 }, // Lumière dorée = impact esthétique
  'Heure dorée': { aesthetic: 0.08, theme: 0.02 }, // FR

  // ========== ARCHITECTURE (4 sous-catégories) ==========
  'Exterior': { preservation: 0.05, technical: 0.03 }, // Structure + qualité lignes
  'Extérieur': { preservation: 0.05, technical: 0.03 }, // FR
  'Interior Room': { aesthetic: 0.05, technical: 0.02 }, // Ambiance + qualité
  'Intérieur': { aesthetic: 0.05, technical: 0.02 }, // FR
  'Architectural Detail': { technical: 0.06, preservation: 0.03 }, // Qualité + structure
  'Staging': { aesthetic: 0.07, preservation: -0.02 }, // Présentation + créativité
  'Mise en scène': { aesthetic: 0.07, preservation: -0.02 }, // FR

  // ========== EVENTS (4 sous-catégories) ==========
  'Group Shot': { preservation: 0.06, theme: 0.02 }, // Identités multiples + cohérence
  'Photo de groupe': { preservation: 0.06, theme: 0.02 }, // FR
  'Couple Highlight': { preservation: 0.07, aesthetic: 0.03 }, // Identité couple + présentation
  'Mise en valeur du couple': { preservation: 0.07, aesthetic: 0.03 }, // FR
  'Speaker': { preservation: 0.05, technical: 0.03 }, // Identité + clarté
  'Orateur': { preservation: 0.05, technical: 0.03 }, // FR
  'Candids': { aesthetic: 0.04, preservation: 0.02 }, // Moment naturel + identité
  'Spontanés': { aesthetic: 0.04, preservation: 0.02 }, // FR

  // ========== SPORTS/FITNESS (4 sous-catégories) ==========
  'Action Shot': { technical: 0.06, aesthetic: 0.03 }, // Freeze motion + dynamisme
  'Pose/Form': { preservation: 0.04, technical: 0.04 }, // Identité athlète + qualité forme
  'Pose/Forme': { preservation: 0.04, technical: 0.04 }, // FR
  'Equipment': { technical: 0.05, preservation: 0.03 }, // Qualité équipement + identité
  'Équipement': { technical: 0.05, preservation: 0.03 }, // FR
  'Progress': { aesthetic: 0.05, theme: 0.03 }, // Présentation transformation + cohérence
  'Progrès': { aesthetic: 0.05, theme: 0.03 }, // FR

  // ========== ADS/MARKETING (4 sous-catégories) ==========
  'Product Ad': { aesthetic: 0.08, preservation: 0.03 }, // Impact visuel + identité produit
  'Publicité produit': { aesthetic: 0.08, preservation: 0.03 }, // FR
  'Lifestyle': { aesthetic: 0.09, preservation: -0.02 }, // Impact maximal + liberté
  'Style de vie': { aesthetic: 0.09, preservation: -0.02 }, // FR
  'Banner': { aesthetic: 0.10, technical: 0.02 }, // Impact visuel maximal + qualité
  'Bannière': { aesthetic: 0.10, technical: 0.02 }, // FR
  'Story/Vertical': { aesthetic: 0.08, theme: 0.03 }, // Impact format + cohérence narrative

  // ========== LEGACY/FALLBACKS (conserver pour compatibilité) ==========
  'Arrière-plan': { preservation: 0.05 },
  'Background': { preservation: 0.05 },
  'Éclairage': { technical: 0.03 },
  'Lighting': { technical: 0.03 },
  'Couleurs': { aesthetic: 0.02 },
  'Colors': { aesthetic: 0.02 },
  'Netteté/Détails': { technical: 0.05 },
  'Sharpness/Details': { technical: 0.05 },
  'Photo Complète': { preservation: -0.03 },
  'Full Enhancement': { preservation: -0.03 },
  'Product Background': { aesthetic: 0.03 },
  'Complete Look': { preservation: 0.05 },
  'Style Enhancement': { aesthetic: 0.04 },
  'Full Pet': { preservation: 0.06 },
  'Pet Background': { preservation: 0.08 },
  'Pet Lighting': { technical: 0.02 },
  'Landscape': { aesthetic: 0.05, preservation: -0.03 },
  'Details': { technical: 0.04 },
  'Food Styling': { aesthetic: 0.04 },
  'Food Background': { aesthetic: 0.05, preservation: -0.02 },
};

/**
 * DERIVATIVE MODULATIONS (45 rules)
 * Apply to specific use cases/derivatives to optimize for context
 */
const DERIVATIVE_MODULATIONS: Record<string, Partial<ContextualWeights>> = {
  // Professional derivatives
  'LinkedIn': { preservation: 0.15, aesthetic: -0.10 }, // +15% preservation, -10% aesthetic
  'Professional': { preservation: 0.10, aesthetic: -0.05 }, // +10% preservation, -5% aesthetic
  'Portrait Studio': { aesthetic: 0.08, technical: 0.05 }, // +8% aesthetic, +5% technical
  'Corporate': { preservation: 0.12, aesthetic: -0.08 }, // +12% preservation, -8% aesthetic
  
  // Dating & Social derivatives
  'Dating Apps': { preservation: 0.12, aesthetic: 0.05 }, // +12% preservation, +5% aesthetic
  'Social Media': { aesthetic: 0.08, preservation: -0.04 }, // +8% aesthetic, -4% preservation
  'Instagram': { aesthetic: 0.10, preservation: -0.05 }, // +10% aesthetic, -5% preservation
  'Facebook': { preservation: 0.03 }, // +3% preservation
  'Profile Picture': { preservation: 0.08 }, // +8% preservation
  
  // E-commerce derivatives
  'E-commerce': { preservation: 0.10, technical: 0.05 }, // +10% preservation, +5% technical
  'Amazon': { preservation: 0.12, technical: 0.06 }, // +12% preservation, +6% technical
  'Etsy': { aesthetic: 0.06, preservation: 0.04 }, // +6% aesthetic, +4% preservation
  'Product Photography': { technical: 0.08 }, // +8% technical
  
  // Fashion derivatives
  'Editorial': { aesthetic: 0.10, preservation: -0.05 }, // +10% aesthetic, -5% preservation
  'Lookbook': { aesthetic: 0.08 }, // +8% aesthetic
  'Fashion Blog': { aesthetic: 0.06 }, // +6% aesthetic
  'Catalog': { preservation: 0.05, technical: 0.03 }, // +5% preservation, +3% technical
  
  // Food derivatives
  'Restaurant Menu': { aesthetic: 0.08, technical: 0.04 }, // +8% aesthetic, +4% technical
  'Food Blog': { aesthetic: 0.10, preservation: -0.03 }, // +10% aesthetic, -3% preservation
  'Recipe': { preservation: 0.05 }, // +5% preservation (dish recognizability)
  'Delivery App': { aesthetic: 0.06 }, // +6% aesthetic
  
  // Nature derivatives
  'Wallpaper': { aesthetic: 0.12, preservation: -0.06 }, // +12% aesthetic, -6% preservation
  'Travel Blog': { aesthetic: 0.08 }, // +8% aesthetic
  'National Geographic': { technical: 0.10, aesthetic: 0.05 }, // +10% technical, +5% aesthetic
  'Stock Photography': { technical: 0.08 }, // +8% technical
  
  // Pet derivatives
  'Pet Portrait': { preservation: 0.10 }, // +10% preservation
  'Veterinary': { preservation: 0.12, technical: 0.05 }, // +12% preservation, +5% technical
  'Pet Adoption': { preservation: 0.08, aesthetic: 0.04 }, // +8% preservation, +4% aesthetic
  'Pet Social': { aesthetic: 0.06 }, // +6% aesthetic
  
  // Event derivatives
  'Wedding': { preservation: 0.10, aesthetic: 0.06 }, // +10% preservation, +6% aesthetic
  'Birthday': { aesthetic: 0.08 }, // +8% aesthetic
  'Graduation': { preservation: 0.08 }, // +8% preservation
  'Family Event': { preservation: 0.06 }, // +6% preservation
  
  // Vacation/Leisure derivatives
  'Vacation': { aesthetic: 0.10, preservation: 0.03, technical: -0.02 }, // +10% aesthetic, +3% preservation, -2% technical
  'Vacances': { aesthetic: 0.10, preservation: 0.03, technical: -0.02 }, // FR
  'Vacaciones': { aesthetic: 0.10, preservation: 0.03, technical: -0.02 }, // ES
  'Urlaub': { aesthetic: 0.10, preservation: 0.03, technical: -0.02 }, // DE
  'Férias': { aesthetic: 0.10, preservation: 0.03, technical: -0.02 }, // PT
  'Vacanza': { aesthetic: 0.10, preservation: 0.03, technical: -0.02 }, // IT
  
  // Art derivatives
  'Art Print': { aesthetic: 0.12 }, // +12% aesthetic
  'Gallery': { aesthetic: 0.10 }, // +10% aesthetic
  'Fine Art': { aesthetic: 0.15, preservation: -0.08 }, // +15% aesthetic, -8% preservation
  
  // Marketing derivatives
  'Advertisement': { aesthetic: 0.10, preservation: -0.05 }, // +10% aesthetic, -5% preservation
  'Brochure': { technical: 0.06, aesthetic: 0.04 }, // +6% technical, +4% aesthetic
  'Banner': { aesthetic: 0.08 }, // +8% aesthetic
  'Poster': { aesthetic: 0.10 }, // +10% aesthetic
  
  // Real Estate derivatives
  'Real Estate': { technical: 0.08, aesthetic: 0.05 }, // +8% technical, +5% aesthetic
  'Interior': { aesthetic: 0.08 }, // +8% aesthetic
  'Architecture': { technical: 0.10 }, // +10% technical
};

// ============= MATRIX GENERATION FUNCTIONS =============

/**
 * Validates that a profile's weights sum to 1.0 (with tolerance)
 */
export function validateProfile(weights: ContextualWeights, context: string): boolean {
  const sum = weights.preservation + weights.aesthetic + weights.technical + weights.theme;
  const tolerance = 0.001;
  
  if (Math.abs(sum - 1.0) > tolerance) {
    console.error(`[weightGenerator] ❌ Invalid profile "${context}": sum=${sum.toFixed(3)}`);
    return false;
  }
  
  return true;
}

/**
 * 🎯 FIX CPU TIMEOUT: Get base profile for JIT generation
 * Used by renderIntensityMatrix to generate weights on-demand
 */
export function getBaseProfile(
  category: string,
  renderMode: RenderMode,
  intensityMode: IntensityMode
): BaseProfile | null {
  const allProfiles = [...CREATIVE_BASE_PROFILES, ...FAITHFUL_BASE_PROFILES];

  const profile = allProfiles.find(p =>
    p.category === category &&
    p.renderMode === renderMode &&
    p.intensityMode === intensityMode
  );

  return profile || null;
}

/**
 * 🎯 FIX CPU TIMEOUT: Export applyModulations as JIT function
 * Used by renderIntensityMatrix to apply subcategory/derivative modulations on-demand
 *
 * 🔬 PHASE 1.1: Now includes contextualized theme weight calculation
 */
export function applyModulationsJIT(
  baseWeights: ContextualWeights,
  category: string,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  return applyModulations(baseWeights, category, subCategory, derivative);
}

/**
 * Apply modulations to base weights and normalize to sum = 1.0
 *
 * 🔬 PHASE 1.1 ENHANCEMENT: Contextualized theme weights
 * - Calculates theme weight based on category AND derivative
 * - Uses MAXIMUM of both (most demanding context dictates)
 * - Theme can range from 5% (default) to 18% (Editorial/Fine Art)
 */
function applyModulations(
  baseWeights: ContextualWeights,
  category: string,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  const modulated = { ...baseWeights };

  // 🔬 PHASE 1.1: Recalculate theme based on context
  // This allows theme to be boosted from base 5% to up to 18% if context demands
  const contextualTheme = getContextualThemeWeight(category, derivative);
  if (contextualTheme > modulated.theme) {
    console.log(`[ThemeModulation] 📈 Boosting theme: ${(modulated.theme*100).toFixed(0)}% → ${(contextualTheme*100).toFixed(0)}%`);
    modulated.theme = contextualTheme;
  }

  // Apply subcategory modulation (existing logic)
  if (subCategory && SUBCATEGORY_MODULATIONS[subCategory]) {
    const subMod = SUBCATEGORY_MODULATIONS[subCategory];
    if (subMod.preservation !== undefined) modulated.preservation += subMod.preservation;
    if (subMod.aesthetic !== undefined) modulated.aesthetic += subMod.aesthetic;
    if (subMod.technical !== undefined) modulated.technical += subMod.technical;
    // NOTE: theme modulation from SUBCATEGORY_MODULATIONS is still applied, but contextualized theme takes precedence if higher
    if (subMod.theme !== undefined) modulated.theme += subMod.theme;
  }

  // Apply derivative modulation (existing logic, EXCEPT theme which was already handled above)
  if (derivative && DERIVATIVE_MODULATIONS[derivative]) {
    const derivMod = DERIVATIVE_MODULATIONS[derivative];
    if (derivMod.preservation !== undefined) modulated.preservation += derivMod.preservation;
    if (derivMod.aesthetic !== undefined) modulated.aesthetic += derivMod.aesthetic;
    if (derivMod.technical !== undefined) modulated.technical += derivMod.technical;
    // Skip theme modulation from DERIVATIVE_MODULATIONS (already handled by getContextualThemeWeight above)
  }

  // ✅ FIX: Clamp negative values to 0 BEFORE normalization
  // This prevents negative weights when modulations push values below zero
  modulated.preservation = Math.max(0, modulated.preservation);
  modulated.aesthetic = Math.max(0, modulated.aesthetic);
  modulated.technical = Math.max(0, modulated.technical);
  modulated.theme = Math.max(0, modulated.theme);

  // Normalize to ensure sum = 1.0
  const sum = modulated.preservation + modulated.aesthetic + modulated.technical + modulated.theme;

  // ✅ FIX: Safety check - if all weights were negative, return defaults
  if (sum === 0) {
    console.error('[weightGenerator] ⚠️ All weights became negative after modulation, using defaults');
    return { preservation: 0.30, aesthetic: 0.35, technical: 0.25, theme: 0.10 };
  }

  return {
    preservation: modulated.preservation / sum,
    aesthetic: modulated.aesthetic / sum,
    technical: modulated.technical / sum,
    theme: modulated.theme / sum,
  };
}

/**
 * Generate the full 2D matrix (~512 entries)
 * Format: "{category}|{subCategory}|{derivative}|{renderMode}|{intensityMode}"
 */
export function generateMatrix(): Record<string, ContextualWeights> {
  const matrix: Record<string, ContextualWeights> = {};
  const allProfiles = [...CREATIVE_BASE_PROFILES, ...FAITHFUL_BASE_PROFILES];
  
  console.log('[weightGenerator] 🏗️ Generating 2D matrix...');
  
  // Generate base profiles without modulations (category-level keys)
  for (const profile of allProfiles) {
    const key = `${profile.category}|||${profile.renderMode}|${profile.intensityMode}`;
    matrix[key] = profile.weights;
    
    if (!validateProfile(profile.weights, key)) {
      console.error(`[weightGenerator] ❌ Base profile validation failed: ${key}`);
    }
  }
  
  console.log(`[weightGenerator] ✅ Generated ${allProfiles.length} base profiles`);
  
  // Generate profiles with subcategory modulations
  const subcategories = Object.keys(SUBCATEGORY_MODULATIONS);
  for (const profile of allProfiles) {
    for (const subCategory of subcategories) {
      // 🔬 PHASE 1.1: Pass category for contextualized theme
      const modulatedWeights = applyModulations(profile.weights, profile.category, subCategory);
      const key = `${profile.category}|${subCategory}||${profile.renderMode}|${profile.intensityMode}`;
      matrix[key] = modulatedWeights;

      if (!validateProfile(modulatedWeights, key)) {
        console.error(`[weightGenerator] ❌ SubCategory profile validation failed: ${key}`);
      }
    }
  }

  console.log(`[weightGenerator] ✅ Generated ${allProfiles.length * subcategories.length} subcategory profiles`);

  // Generate profiles with derivative modulations (most specific)
  const derivatives = Object.keys(DERIVATIVE_MODULATIONS);
  for (const profile of allProfiles) {
    for (const derivative of derivatives) {
      // 🔬 PHASE 1.1: Pass category for contextualized theme
      const modulatedWeights = applyModulations(profile.weights, profile.category, undefined, derivative);
      const key = `${profile.category}||${derivative}|${profile.renderMode}|${profile.intensityMode}`;
      matrix[key] = modulatedWeights;

      if (!validateProfile(modulatedWeights, key)) {
        console.error(`[weightGenerator] ❌ Derivative profile validation failed: ${key}`);
      }
    }
  }

  console.log(`[weightGenerator] ✅ Generated ${allProfiles.length * derivatives.length} derivative profiles`);

  // Generate combined subcategory + derivative profiles (most specific)
  let combinedCount = 0;
  for (const profile of allProfiles) {
    for (const subCategory of subcategories) {
      for (const derivative of derivatives) {
        // 🔬 PHASE 1.1: Pass category for contextualized theme
        const modulatedWeights = applyModulations(profile.weights, profile.category, subCategory, derivative);
        const key = `${profile.category}|${subCategory}|${derivative}|${profile.renderMode}|${profile.intensityMode}`;
        matrix[key] = modulatedWeights;
        combinedCount++;

        if (!validateProfile(modulatedWeights, key)) {
          console.error(`[weightGenerator] ❌ Combined profile validation failed: ${key}`);
        }
      }
    }
  }
  
  console.log(`[weightGenerator] ✅ Generated ${combinedCount} combined profiles`);
  console.log(`[weightGenerator] 🎯 Total matrix entries: ${Object.keys(matrix).length}`);
  
  return matrix;
}
