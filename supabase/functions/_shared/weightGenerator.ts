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

// ============= 42 BASE PROFILES (7 categories × 3 intensities × 2 render modes) =============

/**
 * BASE PROFILES - CREATIVE MODE
 * Creative mode prioritizes aesthetic appeal and allows more transformations
 */
const CREATIVE_BASE_PROFILES: BaseProfile[] = [
  // SELFIE/PORTRAIT - Creative
  { category: 'Selfie/Portrait', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.45, aesthetic: 0.35, technical: 0.15, theme: 0.05 } },
  { category: 'Selfie/Portrait', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.38, aesthetic: 0.42, technical: 0.15, theme: 0.05 } },
  { category: 'Selfie/Portrait', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.30, aesthetic: 0.50, technical: 0.15, theme: 0.05 } },
  
  // COUPLE/GROUP - Creative
  { category: 'Couple/Group', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.50, aesthetic: 0.32, technical: 0.15, theme: 0.03 } },
  { category: 'Couple/Group', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.42, aesthetic: 0.40, technical: 0.15, theme: 0.03 } },
  { category: 'Couple/Group', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.35, aesthetic: 0.48, technical: 0.14, theme: 0.03 } },
  
  // PRODUCT - Creative (⭐ Corrected: +8% preservation for subtle)
  { category: 'Product', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.38, aesthetic: 0.35, technical: 0.22, theme: 0.05 } },
  { category: 'Product', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.30, aesthetic: 0.42, technical: 0.23, theme: 0.05 } },
  { category: 'Product', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.22, aesthetic: 0.48, technical: 0.25, theme: 0.05 } },
  
  // FASHION - Creative (⭐ Corrected: -5% aesthetic for balanced)
  { category: 'Fashion', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.35, aesthetic: 0.42, technical: 0.18, theme: 0.05 } },
  { category: 'Fashion', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.28, aesthetic: 0.45, technical: 0.22, theme: 0.05 } },
  { category: 'Fashion', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.20, aesthetic: 0.52, technical: 0.23, theme: 0.05 } },
  
  // PETS/ANIMALS - Creative
  { category: 'Pets/Animals', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.48, aesthetic: 0.35, technical: 0.14, theme: 0.03 } },
  { category: 'Pets/Animals', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.40, aesthetic: 0.42, technical: 0.15, theme: 0.03 } },
  { category: 'Pets/Animals', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.32, aesthetic: 0.50, technical: 0.15, theme: 0.03 } },
  
  // NATURE - Creative
  { category: 'Nature', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.12, aesthetic: 0.52, technical: 0.31, theme: 0.05 } },
  { category: 'Nature', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.08, aesthetic: 0.58, technical: 0.29, theme: 0.05 } },
  { category: 'Nature', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.05, aesthetic: 0.65, technical: 0.25, theme: 0.05 } },
  
  // FOOD/BEVERAGE - Creative
  { category: 'Food/Beverage', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.28, aesthetic: 0.46, technical: 0.21, theme: 0.05 } },
  { category: 'Food/Beverage', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.22, aesthetic: 0.52, technical: 0.21, theme: 0.05 } },
  { category: 'Food/Beverage', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.15, aesthetic: 0.58, technical: 0.22, theme: 0.05 } },

  // CREATIVE ART - Creative
  { category: 'Creative Art', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.10, aesthetic: 0.55, technical: 0.28, theme: 0.07 } },
  { category: 'Creative Art', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.05, aesthetic: 0.62, technical: 0.26, theme: 0.07 } },
  { category: 'Creative Art', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.02, aesthetic: 0.70, technical: 0.21, theme: 0.07 } },

  // ARCHITECTURE - Creative
  { category: 'Architecture', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.32, aesthetic: 0.42, technical: 0.20, theme: 0.06 } },
  { category: 'Architecture', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.25, aesthetic: 0.48, technical: 0.21, theme: 0.06 } },
  { category: 'Architecture', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.18, aesthetic: 0.54, technical: 0.22, theme: 0.06 } },

  // EVENTS - Creative
  { category: 'Events', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.48, aesthetic: 0.35, technical: 0.12, theme: 0.05 } },
  { category: 'Events', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.40, aesthetic: 0.42, technical: 0.13, theme: 0.05 } },
  { category: 'Events', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.32, aesthetic: 0.50, technical: 0.13, theme: 0.05 } },

  // SPORTS/FITNESS - Creative
  { category: 'Sports/Fitness', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.38, aesthetic: 0.38, technical: 0.20, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.30, aesthetic: 0.45, technical: 0.21, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.22, aesthetic: 0.52, technical: 0.22, theme: 0.04 } },

  // ADS/MARKETING - Creative
  { category: 'Ads/Marketing', renderMode: 'creative', intensityMode: 'subtle', weights: { preservation: 0.28, aesthetic: 0.48, technical: 0.18, theme: 0.06 } },
  { category: 'Ads/Marketing', renderMode: 'creative', intensityMode: 'balanced', weights: { preservation: 0.20, aesthetic: 0.55, technical: 0.19, theme: 0.06 } },
  { category: 'Ads/Marketing', renderMode: 'creative', intensityMode: 'intense', weights: { preservation: 0.12, aesthetic: 0.62, technical: 0.20, theme: 0.06 } },
];

/**
 * BASE PROFILES - FAITHFUL MODE
 * Faithful mode prioritizes subject preservation and fidelity
 */
const FAITHFUL_BASE_PROFILES: BaseProfile[] = [
  // SELFIE/PORTRAIT - Faithful
  { category: 'Selfie/Portrait', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.65, aesthetic: 0.22, technical: 0.10, theme: 0.03 } },
  { category: 'Selfie/Portrait', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.55, aesthetic: 0.28, technical: 0.14, theme: 0.03 } },
  { category: 'Selfie/Portrait', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.45, aesthetic: 0.32, technical: 0.20, theme: 0.03 } },
  
  // COUPLE/GROUP - Faithful
  { category: 'Couple/Group', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.72, aesthetic: 0.18, technical: 0.08, theme: 0.02 } },
  { category: 'Couple/Group', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.62, aesthetic: 0.24, technical: 0.12, theme: 0.02 } },
  { category: 'Couple/Group', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.52, aesthetic: 0.30, technical: 0.16, theme: 0.02 } },
  
  // PRODUCT - Faithful
  { category: 'Product', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.50, aesthetic: 0.28, technical: 0.18, theme: 0.04 } },
  { category: 'Product', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.45, aesthetic: 0.30, technical: 0.20, theme: 0.05 } },
  { category: 'Product', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.38, aesthetic: 0.32, technical: 0.25, theme: 0.05 } },
  
  // FASHION - Faithful
  { category: 'Fashion', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.55, aesthetic: 0.28, technical: 0.14, theme: 0.03 } },
  { category: 'Fashion', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.48, aesthetic: 0.32, technical: 0.17, theme: 0.03 } },
  { category: 'Fashion', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.40, aesthetic: 0.38, technical: 0.19, theme: 0.03 } },
  
  // PETS/ANIMALS - Faithful
  { category: 'Pets/Animals', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.68, aesthetic: 0.22, technical: 0.08, theme: 0.02 } },
  { category: 'Pets/Animals', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.58, aesthetic: 0.28, technical: 0.12, theme: 0.02 } },
  { category: 'Pets/Animals', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.48, aesthetic: 0.34, technical: 0.16, theme: 0.02 } },

  // CREATIVE ART - Faithful
  { category: 'Creative Art', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.25, aesthetic: 0.48, technical: 0.22, theme: 0.05 } },
  { category: 'Creative Art', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.18, aesthetic: 0.55, technical: 0.22, theme: 0.05 } },
  { category: 'Creative Art', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.12, aesthetic: 0.60, technical: 0.23, theme: 0.05 } },

  // ARCHITECTURE - Faithful
  { category: 'Architecture', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.48, aesthetic: 0.32, technical: 0.16, theme: 0.04 } },
  { category: 'Architecture', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.40, aesthetic: 0.38, technical: 0.18, theme: 0.04 } },
  { category: 'Architecture', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.32, aesthetic: 0.42, technical: 0.22, theme: 0.04 } },

  // EVENTS - Faithful
  { category: 'Events', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.68, aesthetic: 0.22, technical: 0.08, theme: 0.02 } },
  { category: 'Events', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.58, aesthetic: 0.28, technical: 0.12, theme: 0.02 } },
  { category: 'Events', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.48, aesthetic: 0.34, technical: 0.16, theme: 0.02 } },

  // SPORTS/FITNESS - Faithful
  { category: 'Sports/Fitness', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.52, aesthetic: 0.28, technical: 0.16, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.44, aesthetic: 0.32, technical: 0.20, theme: 0.04 } },
  { category: 'Sports/Fitness', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.36, aesthetic: 0.36, technical: 0.24, theme: 0.04 } },

  // ADS/MARKETING - Faithful
  { category: 'Ads/Marketing', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.42, aesthetic: 0.38, technical: 0.15, theme: 0.05 } },
  { category: 'Ads/Marketing', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.34, aesthetic: 0.44, technical: 0.17, theme: 0.05 } },
  { category: 'Ads/Marketing', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.26, aesthetic: 0.50, technical: 0.19, theme: 0.05 } },
  
  // NATURE - Faithful (⭐ Corrected: +7% preservation for intense)
  { category: 'Nature', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.28, aesthetic: 0.45, technical: 0.22, theme: 0.05 } },
  { category: 'Nature', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.22, aesthetic: 0.52, technical: 0.21, theme: 0.05 } },
  { category: 'Nature', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.42, aesthetic: 0.35, technical: 0.18, theme: 0.05 } },
  
  // FOOD/BEVERAGE - Faithful
  { category: 'Food/Beverage', renderMode: 'faithful', intensityMode: 'subtle', weights: { preservation: 0.42, aesthetic: 0.38, technical: 0.16, theme: 0.04 } },
  { category: 'Food/Beverage', renderMode: 'faithful', intensityMode: 'balanced', weights: { preservation: 0.35, aesthetic: 0.42, technical: 0.19, theme: 0.04 } },
  { category: 'Food/Beverage', renderMode: 'faithful', intensityMode: 'intense', weights: { preservation: 0.28, aesthetic: 0.48, technical: 0.20, theme: 0.04 } },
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
 */
export function applyModulationsJIT(
  baseWeights: ContextualWeights,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  return applyModulations(baseWeights, subCategory, derivative);
}

/**
 * Apply modulations to base weights and normalize to sum = 1.0
 */
function applyModulations(
  baseWeights: ContextualWeights,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  const modulated = { ...baseWeights };

  // Apply subcategory modulation
  if (subCategory && SUBCATEGORY_MODULATIONS[subCategory]) {
    const subMod = SUBCATEGORY_MODULATIONS[subCategory];
    if (subMod.preservation !== undefined) modulated.preservation += subMod.preservation;
    if (subMod.aesthetic !== undefined) modulated.aesthetic += subMod.aesthetic;
    if (subMod.technical !== undefined) modulated.technical += subMod.technical;
    if (subMod.theme !== undefined) modulated.theme += subMod.theme;
  }

  // Apply derivative modulation
  if (derivative && DERIVATIVE_MODULATIONS[derivative]) {
    const derivMod = DERIVATIVE_MODULATIONS[derivative];
    if (derivMod.preservation !== undefined) modulated.preservation += derivMod.preservation;
    if (derivMod.aesthetic !== undefined) modulated.aesthetic += derivMod.aesthetic;
    if (derivMod.technical !== undefined) modulated.technical += derivMod.technical;
    if (derivMod.theme !== undefined) modulated.theme += derivMod.theme;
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
      const modulatedWeights = applyModulations(profile.weights, subCategory);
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
      const modulatedWeights = applyModulations(profile.weights, undefined, derivative);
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
        const modulatedWeights = applyModulations(profile.weights, subCategory, derivative);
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
