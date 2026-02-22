/**
 * PHASE 3 : SPECIALIZED ASPECTS SYSTEM
 *
 * Nouveau fichier : supabase/functions/_shared/specializedAspects.ts
 *
 * Ce fichier définit ~200-300 aspects spécialisés pour les 51 sous-catégories
 */

export interface SpecializedAspect {
  aspect: string;           // Technical ID
  label: string;            // Display label
  category: string;         // Parent category
  subCategories: string[];  // Applicable subcategories
  description: string;      // What this aspect does
}

// ============================================================================
// SELFIE/PORTRAIT - 7 subcategories
// ============================================================================

export const SELFIE_PORTRAIT_ASPECTS: SpecializedAspect[] = [
  // === HAIRSTYLE (6 aspects) ===
  {
    aspect: 'hair_definition',
    label: 'Hair Definition',
    category: 'Selfie/Portrait',
    subCategories: ['Hairstyle', 'Coiffure', 'Full Image', 'Image complète'],
    description: 'Enhance individual hair strand definition and separation'
  },
  {
    aspect: 'hair_shine',
    label: 'Hair Shine',
    category: 'Selfie/Portrait',
    subCategories: ['Hairstyle', 'Coiffure', 'Full Image', 'Image complète'],
    description: 'Add natural shine and healthy glow to hair'
  },
  {
    aspect: 'hair_volume_boost',
    label: 'Hair Volume',
    category: 'Selfie/Portrait',
    subCategories: ['Hairstyle', 'Coiffure'],
    description: 'Enhance perceived hair volume and thickness'
  },
  {
    aspect: 'hair_texture_enhancement',
    label: 'Hair Texture',
    category: 'Selfie/Portrait',
    subCategories: ['Hairstyle', 'Coiffure'],
    description: 'Improve hair texture clarity (curly, straight, wavy)'
  },
  {
    aspect: 'hair_color_vibrance',
    label: 'Hair Color Vibrance',
    category: 'Selfie/Portrait',
    subCategories: ['Hairstyle', 'Coiffure', 'Full Image', 'Image complète'],
    description: 'Enhance hair color richness and depth'
  },
  {
    aspect: 'flyaway_control',
    label: 'Flyaway Control',
    category: 'Selfie/Portrait',
    subCategories: ['Hairstyle', 'Coiffure'],
    description: 'Subtly reduce stray hairs while maintaining naturalness'
  },

  // === FACE (7 aspects) ===
  {
    aspect: 'facial_clarity',
    label: 'Facial Clarity',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage', 'Full Image', 'Image complète', 'Upper Body', 'Haut du corps'],
    description: 'Enhance overall facial clarity and definition'
  },
  {
    aspect: 'skin_smoothness',
    label: 'Skin Smoothness',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage', 'Make-up', 'Maquillage', 'Full Image', 'Image complète'],
    description: 'Subtle skin smoothing while preserving natural texture'
  },
  {
    aspect: 'skin_tone_balance',
    label: 'Skin Tone Balance',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage', 'Make-up', 'Maquillage', 'Full Image', 'Image complète'],
    description: 'Even out skin tone and reduce redness/discoloration'
  },
  {
    aspect: 'pore_refinement',
    label: 'Pore Refinement',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage'],
    description: 'Subtly minimize pore visibility'
  },
  {
    aspect: 'natural_skin_glow',
    label: 'Natural Glow',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage', 'Make-up', 'Maquillage', 'Upper Body', 'Haut du corps'],
    description: 'Add healthy, natural-looking skin radiance'
  },
  {
    aspect: 'facial_symmetry',
    label: 'Facial Balance',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage'],
    description: 'Subtle facial balance enhancement'
  },
  {
    aspect: 'eye_enhancement',
    label: 'Eye Enhancement',
    category: 'Selfie/Portrait',
    subCategories: ['Face', 'Visage', 'Make-up', 'Maquillage', 'Upper Body', 'Haut du corps'],
    description: 'Enhance eye clarity, brightness, and definition'
  },

  // === MAKE-UP (6 aspects) ===
  {
    aspect: 'makeup_color_vibrance',
    label: 'Makeup Color',
    category: 'Selfie/Portrait',
    subCategories: ['Make-up', 'Maquillage', 'Face', 'Visage'],
    description: 'Enhance makeup color richness and vibrancy'
  },
  {
    aspect: 'lip_color_definition',
    label: 'Lip Color',
    category: 'Selfie/Portrait',
    subCategories: ['Make-up', 'Maquillage', 'Face', 'Visage'],
    description: 'Enhance lip color and definition'
  },
  {
    aspect: 'eye_makeup_definition',
    label: 'Eye Makeup',
    category: 'Selfie/Portrait',
    subCategories: ['Make-up', 'Maquillage', 'Face', 'Visage'],
    description: 'Enhance eye makeup visibility and definition'
  },
  {
    aspect: 'eyebrow_definition',
    label: 'Eyebrow Definition',
    category: 'Selfie/Portrait',
    subCategories: ['Make-up', 'Maquillage', 'Face', 'Visage'],
    description: 'Sharpen eyebrow definition and shape'
  },
  {
    aspect: 'blush_enhancement',
    label: 'Blush Enhancement',
    category: 'Selfie/Portrait',
    subCategories: ['Make-up', 'Maquillage'],
    description: 'Enhance blush visibility and natural-looking flush'
  },
  {
    aspect: 'contour_definition',
    label: 'Contour Definition',
    category: 'Selfie/Portrait',
    subCategories: ['Make-up', 'Maquillage'],
    description: 'Enhance facial contour and dimension'
  },

  // === OUTFIT (6 aspects) ===
  {
    aspect: 'fabric_texture',
    label: 'Fabric Texture',
    category: 'Selfie/Portrait',
    subCategories: ['Outfit', 'Tenue', 'Upper Body', 'Haut du corps', 'Full Body', 'Corps entier'],
    description: 'Enhance clothing fabric texture and detail'
  },
  {
    aspect: 'clothing_contrast',
    label: 'Clothing Contrast',
    category: 'Selfie/Portrait',
    subCategories: ['Outfit', 'Tenue', 'Upper Body', 'Haut du corps', 'Full Body', 'Corps entier'],
    description: 'Boost clothing contrast against background/skin'
  },
  {
    aspect: 'pattern_clarity',
    label: 'Pattern Clarity',
    category: 'Selfie/Portrait',
    subCategories: ['Outfit', 'Tenue', 'Upper Body', 'Haut du corps'],
    description: 'Sharpen clothing patterns and prints'
  },
  {
    aspect: 'garment_detail',
    label: 'Garment Details',
    category: 'Selfie/Portrait',
    subCategories: ['Outfit', 'Tenue'],
    description: 'Enhance garment details (buttons, seams, stitching)'
  },
  {
    aspect: 'clothing_color_pop',
    label: 'Clothing Color',
    category: 'Selfie/Portrait',
    subCategories: ['Outfit', 'Tenue', 'Upper Body', 'Haut du corps', 'Full Body', 'Corps entier'],
    description: 'Make clothing colors more vibrant and eye-catching'
  },
  {
    aspect: 'fabric_sheen',
    label: 'Fabric Sheen',
    category: 'Selfie/Portrait',
    subCategories: ['Outfit', 'Tenue'],
    description: 'Enhance fabric sheen and material appearance'
  },

  // === UPPER BODY (4 aspects - mostly inherit from above) ===
  {
    aspect: 'posture_enhancement',
    label: 'Posture Enhancement',
    category: 'Selfie/Portrait',
    subCategories: ['Upper Body', 'Haut du corps', 'Full Body', 'Corps entier'],
    description: 'Subtle posture and composition improvement'
  },
  {
    aspect: 'shoulder_definition',
    label: 'Shoulder Definition',
    category: 'Selfie/Portrait',
    subCategories: ['Upper Body', 'Haut du corps', 'Full Body', 'Corps entier'],
    description: 'Enhance shoulder and upper body definition'
  },

  // === FULL BODY (3 aspects) ===
  {
    aspect: 'body_proportion',
    label: 'Body Proportion',
    category: 'Selfie/Portrait',
    subCategories: ['Full Body', 'Corps entier'],
    description: 'Optimize body proportions in frame'
  },
  {
    aspect: 'full_composition',
    label: 'Full Composition',
    category: 'Selfie/Portrait',
    subCategories: ['Full Body', 'Corps entier', 'Full Image', 'Image complète'],
    description: 'Enhance overall composition and framing'
  },
  {
    aspect: 'silhouette_clarity',
    label: 'Silhouette Clarity',
    category: 'Selfie/Portrait',
    subCategories: ['Full Body', 'Corps entier'],
    description: 'Define body silhouette against background'
  },
];

// ============================================================================
// COUPLE/GROUP - 4 subcategories
// ============================================================================

export const COUPLE_GROUP_ASPECTS: SpecializedAspect[] = [
  // === FACES ONLY (5 aspects) ===
  {
    aspect: 'multi_face_clarity',
    label: 'Multi-Face Clarity',
    category: 'Couple/Group',
    subCategories: ['Faces Only', 'Visages uniquement', 'Full Image', 'Image complète'],
    description: 'Ensure all faces are equally clear and well-defined'
  },
  {
    aspect: 'face_balance',
    label: 'Face Balance',
    category: 'Couple/Group',
    subCategories: ['Faces Only', 'Visages uniquement'],
    description: 'Balance lighting and exposure across all faces'
  },
  {
    aspect: 'group_focus',
    label: 'Group Focus',
    category: 'Couple/Group',
    subCategories: ['Faces Only', 'Visages uniquement', 'Full Image', 'Image complète'],
    description: 'Ensure all subjects are in focus'
  },
  {
    aspect: 'expression_enhancement',
    label: 'Expression Enhancement',
    category: 'Couple/Group',
    subCategories: ['Faces Only', 'Visages uniquement', 'Upper Body', 'Haut du corps'],
    description: 'Enhance facial expressions and emotions'
  },
  {
    aspect: 'multi_skin_tone',
    label: 'Multi Skin Tone',
    category: 'Couple/Group',
    subCategories: ['Faces Only', 'Visages uniquement', 'Full Image', 'Image complète'],
    description: 'Balance skin tones across multiple people'
  },

  // === GROUP COMPOSITION (6 aspects) ===
  {
    aspect: 'group_arrangement',
    label: 'Group Arrangement',
    category: 'Couple/Group',
    subCategories: ['Group Composition', 'Composition de groupe', 'Full Image', 'Image complète'],
    description: 'Optimize group positioning and arrangement'
  },
  {
    aspect: 'depth_layering',
    label: 'Depth Layering',
    category: 'Couple/Group',
    subCategories: ['Group Composition', 'Composition de groupe'],
    description: 'Enhance depth perception in group shots'
  },
  {
    aspect: 'unified_lighting',
    label: 'Unified Lighting',
    category: 'Couple/Group',
    subCategories: ['Group Composition', 'Composition de groupe', 'Full Image', 'Image complète'],
    description: 'Create cohesive lighting across the group'
  },
  {
    aspect: 'connection_emphasis',
    label: 'Connection Emphasis',
    category: 'Couple/Group',
    subCategories: ['Group Composition', 'Composition de groupe'],
    description: 'Enhance visual connection between people'
  },
  {
    aspect: 'group_harmony',
    label: 'Group Harmony',
    category: 'Couple/Group',
    subCategories: ['Group Composition', 'Composition de groupe', 'Full Image', 'Image complète'],
    description: 'Create visual harmony and balance in group'
  },
  {
    aspect: 'crowd_clarity',
    label: 'Crowd Clarity',
    category: 'Couple/Group',
    subCategories: ['Group Composition', 'Composition de groupe'],
    description: 'Maintain clarity with multiple people'
  },

  // === UPPER BODY (3 aspects - shared with Selfie) ===
  {
    aspect: 'couple_framing',
    label: 'Couple Framing',
    category: 'Couple/Group',
    subCategories: ['Upper Body', 'Haut du corps'],
    description: 'Optimize framing for couple/group upper body shots'
  },
  {
    aspect: 'interaction_highlight',
    label: 'Interaction Highlight',
    category: 'Couple/Group',
    subCategories: ['Upper Body', 'Haut du corps', 'Full Image', 'Image complète'],
    description: 'Emphasize interaction and connection'
  },
];

// Continué dans PART 2...
