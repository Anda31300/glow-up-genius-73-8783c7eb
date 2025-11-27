# 🎯 PLAN DE RECONSTRUCTION INTELLIGENTE DU SYSTÈME

**Date**: 27 Novembre 2025
**Objectif**: Compléter le système existant sans le casser

---

## 📋 PRINCIPE DIRECTEUR

**NE PAS TOUCHER** :
- ✅ Système 2D Matrix (renderIntensityMatrix.ts)
- ✅ Fallback hiérarchique
- ✅ RenderMode (faithful/creative)
- ✅ Intensity (subtle/balanced/intense)
- ✅ Interpolation

**COMPLÉTER** :
- ➕ Modulations de sous-catégories manquantes
- ➕ Aspects spécialisés par contexte
- ➕ Directives spécifiques
- ➕ Intégration intelligente dans system prompt

---

## 🔧 PHASE 1 : MODULATIONS DE SOUS-CATÉGORIES

### Fichier à modifier : `supabase/functions/_shared/weightGenerator.ts`

**Ligne 120** : `SUBCATEGORY_MODULATIONS`

### Ajouts nécessaires

```typescript
const SUBCATEGORY_MODULATIONS: Record<string, Partial<ContextualWeights>> = {
  // ========== EXISTANTS (NE PAS TOUCHER) ==========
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
  'Full Body': { preservation: 0.04 },
  'Faces Only': { preservation: 0.08 },
  'Full Product': { preservation: 0.07, technical: -0.02 },
  'Product Background': { aesthetic: 0.03 },
  'Complete Look': { preservation: 0.05 },
  'Style Enhancement': { aesthetic: 0.04 },
  'Full Pet': { preservation: 0.06 },
  'Pet Background': { preservation: 0.08 },
  'Pet Lighting': { technical: 0.02 },
  'Landscape': { aesthetic: 0.05, preservation: -0.03 },
  'Details': { technical: 0.04 },
  'Food Styling': { aesthetic: 0.04 },
  'Close-up': { technical: 0.03 },
  'Food Background': { aesthetic: 0.05, preservation: -0.02 },

  // ========== NOUVEAUX - SELFIE/PORTRAIT ==========
  'Full Image': { preservation: -0.03, aesthetic: 0.02 },
  'Face': { preservation: 0.10, aesthetic: 0.02 },
  'Upper Body': { preservation: 0.04, aesthetic: 0.02 },
  'Outfit': { aesthetic: 0.04, technical: 0.02 },
  'Make-up': { aesthetic: 0.05, preservation: 0.04 },
  'Hairstyle': { aesthetic: 0.04, technical: 0.02 },

  // ========== NOUVEAUX - COUPLE/GROUP ==========
  'Group Composition': { preservation: 0.04, theme: 0.02 },

  // ========== NOUVEAUX - FASHION ==========
  'Full Outfit': { preservation: 0.05 },
  'Upper': { preservation: 0.04, aesthetic: 0.03 },
  'Lower': { preservation: 0.04, aesthetic: 0.03 },
  'Flat Lay': { aesthetic: 0.06, preservation: -0.02 },
  'Accessories': { aesthetic: 0.05, technical: 0.03 },
  'Footwear': { preservation: 0.05, technical: 0.04 },

  // ========== NOUVEAUX - FOOD ==========
  'Full Dish': { preservation: 0.05, aesthetic: 0.03 },
  'Drink': { aesthetic: 0.06, technical: 0.02 },
  'Dessert': { aesthetic: 0.07, preservation: 0.02 },
  'Ingredients': { technical: 0.05, preservation: 0.03 },
  'Table Setting': { aesthetic: 0.06, theme: 0.03 },

  // ========== NOUVEAUX - PRODUCTS ==========
  'Packaging': { preservation: 0.06, technical: 0.04 },
  'Lifestyle/In-use': { aesthetic: 0.05, preservation: 0.02 },

  // ========== NOUVEAUX - PETS ==========
  'Pet Portrait': { preservation: 0.08, aesthetic: 0.02 },
  'Owner+Pet': { preservation: 0.07, theme: 0.02 },
  'Action': { technical: 0.04, aesthetic: 0.03 },
  'Breed Detail': { preservation: 0.09, technical: 0.03 },
};
```

**Impact** : Les poids contextuels seront maintenant ajustés intelligemment pour chaque sous-catégorie.

---

## 🎨 PHASE 2 : ASPECTS SPÉCIALISÉS

### Nouveau fichier : `supabase/functions/_shared/specializedAspects.ts`

```typescript
/**
 * SPECIALIZED ASPECTS MATRIX
 * Maps subcategories to their specialized improvement aspects
 */

export interface SpecializedAspect {
  aspect: string;
  label: string;
  category: string;
  applicableSubCategories: string[];
  description: string;
}

export const SPECIALIZED_ASPECTS: SpecializedAspect[] = [
  // ========== SELFIE/PORTRAIT - HAIRSTYLE ==========
  {
    aspect: 'hair_definition',
    label: 'Hair Definition',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Hairstyle'],
    description: 'Enhance individual hair strand definition and separation'
  },
  {
    aspect: 'hair_shine',
    label: 'Hair Shine',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Hairstyle'],
    description: 'Add natural shine and healthy glow to hair'
  },
  {
    aspect: 'hair_volume_boost',
    label: 'Hair Volume',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Hairstyle'],
    description: 'Enhance perceived hair volume and thickness'
  },
  {
    aspect: 'hair_texture_enhancement',
    label: 'Hair Texture',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Hairstyle'],
    description: 'Improve hair texture clarity (curly, straight, wavy)'
  },
  {
    aspect: 'hair_color_vibrance',
    label: 'Hair Color Vibrance',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Hairstyle'],
    description: 'Enhance hair color richness and depth'
  },
  {
    aspect: 'flyaway_reduction',
    label: 'Flyaway Control',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Hairstyle'],
    description: 'Subtly reduce stray hairs while maintaining naturalness'
  },

  // ========== SELFIE/PORTRAIT - FACE ==========
  {
    aspect: 'facial_clarity',
    label: 'Facial Clarity',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Face'],
    description: 'Enhance overall facial clarity and definition'
  },
  {
    aspect: 'skin_smoothness',
    label: 'Skin Smoothness',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Face', 'Make-up'],
    description: 'Subtle skin smoothing while preserving texture'
  },
  {
    aspect: 'skin_tone_balance',
    label: 'Skin Tone Balance',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Face', 'Make-up'],
    description: 'Even out skin tone and reduce redness/discoloration'
  },
  {
    aspect: 'pore_refinement',
    label: 'Pore Refinement',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Face'],
    description: 'Subtly minimize pore visibility'
  },
  {
    aspect: 'natural_skin_glow',
    label: 'Natural Glow',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Face', 'Make-up'],
    description: 'Add healthy, natural-looking skin radiance'
  },
  {
    aspect: 'facial_symmetry',
    label: 'Facial Balance',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Face'],
    description: 'Subtle facial balance enhancement'
  },

  // ========== SELFIE/PORTRAIT - MAKE-UP ==========
  {
    aspect: 'makeup_enhancement',
    label: 'Makeup Enhancement',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Make-up'],
    description: 'Enhance makeup visibility and definition'
  },
  {
    aspect: 'lip_color_vibrance',
    label: 'Lip Color',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Make-up'],
    description: 'Enhance lip color richness'
  },
  {
    aspect: 'eye_definition',
    label: 'Eye Definition',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Make-up', 'Face'],
    description: 'Enhance eye makeup and eye clarity'
  },
  {
    aspect: 'eyebrow_definition',
    label: 'Eyebrow Definition',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Make-up', 'Face'],
    description: 'Sharpen eyebrow definition'
  },

  // ========== SELFIE/PORTRAIT - OUTFIT ==========
  {
    aspect: 'fabric_texture_enhancement',
    label: 'Fabric Texture',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Outfit'],
    description: 'Enhance clothing fabric texture and detail'
  },
  {
    aspect: 'clothing_contrast',
    label: 'Clothing Contrast',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Outfit'],
    description: 'Boost clothing contrast against background/skin'
  },
  {
    aspect: 'pattern_definition',
    label: 'Pattern Definition',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Outfit'],
    description: 'Sharpen clothing patterns and prints'
  },
  {
    aspect: 'garment_detail_sharpness',
    label: 'Garment Details',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Outfit'],
    description: 'Enhance garment details (buttons, seams, stitching)'
  },
  {
    aspect: 'clothing_color_pop',
    label: 'Clothing Color',
    category: 'Selfie/Portrait',
    applicableSubCategories: ['Outfit'],
    description: 'Make clothing colors more vibrant'
  },

  // ========== FASHION ==========
  {
    aspect: 'garment_lighting',
    label: 'Garment Lighting',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Full Outfit', 'Upper', 'Lower'],
    description: 'Optimize lighting to showcase garment features'
  },
  {
    aspect: 'fabric_material_definition',
    label: 'Material Definition',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Full Outfit', 'Upper', 'Lower', 'Accessories'],
    description: 'Enhance fabric material appearance (silk, cotton, leather)'
  },
  {
    aspect: 'style_coherence',
    label: 'Style Coherence',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Full Outfit'],
    description: 'Enhance overall style harmony'
  },
  {
    aspect: 'fashion_color_harmony',
    label: 'Color Harmony',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Full Outfit', 'Flat Lay'],
    description: 'Optimize color combinations in outfit'
  },
  {
    aspect: 'accessory_highlight',
    label: 'Accessory Highlight',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Accessories'],
    description: 'Draw attention to accessories'
  },
  {
    aspect: 'jewelry_sparkle',
    label: 'Jewelry Sparkle',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Accessories'],
    description: 'Enhance jewelry shine and reflections'
  },
  {
    aspect: 'shoe_detail_sharpness',
    label: 'Footwear Details',
    category: 'Fashion/Outfit',
    applicableSubCategories: ['Footwear'],
    description: 'Sharpen shoe details and texture'
  },

  // ========== FOOD ==========
  {
    aspect: 'food_appetizing_enhancement',
    label: 'Appetizing Look',
    category: 'Food/Beverage',
    applicableSubCategories: ['Full Dish', 'Dessert'],
    description: 'Make food look more appetizing and fresh'
  },
  {
    aspect: 'plating_composition',
    label: 'Plating Composition',
    category: 'Food/Beverage',
    applicableSubCategories: ['Full Dish'],
    description: 'Enhance food plating and arrangement'
  },
  {
    aspect: 'food_color_vibrance',
    label: 'Food Color',
    category: 'Food/Beverage',
    applicableSubCategories: ['Full Dish', 'Dessert', 'Ingredients'],
    description: 'Boost food color richness'
  },
  {
    aspect: 'texture_definition',
    label: 'Texture Definition',
    category: 'Food/Beverage',
    applicableSubCategories: ['Full Dish', 'Close-up', 'Dessert'],
    description: 'Enhance food texture visibility (crunchy, creamy, etc.)'
  },
  {
    aspect: 'liquid_clarity',
    label: 'Liquid Clarity',
    category: 'Food/Beverage',
    applicableSubCategories: ['Drink'],
    description: 'Enhance drink clarity and transparency'
  },
  {
    aspect: 'bubble_definition',
    label: 'Bubble Definition',
    category: 'Food/Beverage',
    applicableSubCategories: ['Drink'],
    description: 'Sharpen bubbles and carbonation'
  },
  {
    aspect: 'glass_sparkle',
    label: 'Glass Shine',
    category: 'Food/Beverage',
    applicableSubCategories: ['Drink'],
    description: 'Enhance glass reflections and sparkle'
  },
  {
    aspect: 'ingredient_freshness',
    label: 'Ingredient Freshness',
    category: 'Food/Beverage',
    applicableSubCategories: ['Ingredients'],
    description: 'Make ingredients look fresh and vibrant'
  },
  {
    aspect: 'table_setting_harmony',
    label: 'Setting Harmony',
    category: 'Food/Beverage',
    applicableSubCategories: ['Table Setting'],
    description: 'Enhance table setting composition'
  },

  // ========== PRODUCTS ==========
  {
    aspect: 'product_identity_preservation',
    label: 'Product Identity',
    category: 'Products',
    applicableSubCategories: ['Full Product', 'Packaging'],
    description: 'Preserve product recognizability'
  },
  {
    aspect: 'logo_clarity',
    label: 'Logo Clarity',
    category: 'Products',
    applicableSubCategories: ['Full Product', 'Packaging'],
    description: 'Enhance logo readability'
  },
  {
    aspect: 'packaging_sharpness',
    label: 'Packaging Sharpness',
    category: 'Products',
    applicableSubCategories: ['Packaging'],
    description: 'Sharpen packaging edges and text'
  },
  {
    aspect: 'product_detail_definition',
    label: 'Product Details',
    category: 'Products',
    applicableSubCategories: ['Full Product', 'Close-up'],
    description: 'Enhance product detail visibility'
  },
  {
    aspect: 'material_texture',
    label: 'Material Texture',
    category: 'Products',
    applicableSubCategories: ['Full Product', 'Close-up'],
    description: 'Enhance product material appearance'
  },
  {
    aspect: 'label_readability',
    label: 'Label Readability',
    category: 'Products',
    applicableSubCategories: ['Packaging'],
    description: 'Improve text and label readability'
  },
  {
    aspect: 'contextual_harmony',
    label: 'Context Harmony',
    category: 'Products',
    applicableSubCategories: ['Lifestyle/In-use'],
    description: 'Harmonize product with lifestyle context'
  },

  // ========== PETS ==========
  {
    aspect: 'fur_texture_enhancement',
    label: 'Fur Texture',
    category: 'Pets/Animals',
    applicableSubCategories: ['Pet Portrait', 'Breed Detail'],
    description: 'Enhance fur texture and detail'
  },
  {
    aspect: 'fur_shine',
    label: 'Fur Shine',
    category: 'Pets/Animals',
    applicableSubCategories: ['Pet Portrait', 'Breed Detail'],
    description: 'Add natural fur shine and healthy look'
  },
  {
    aspect: 'eye_sparkle',
    label: 'Eye Sparkle',
    category: 'Pets/Animals',
    applicableSubCategories: ['Pet Portrait', 'Breed Detail'],
    description: 'Enhance pet eye clarity and sparkle'
  },
  {
    aspect: 'nose_detail',
    label: 'Nose Detail',
    category: 'Pets/Animals',
    applicableSubCategories: ['Pet Portrait', 'Breed Detail'],
    description: 'Sharpen nose texture and detail'
  },
  {
    aspect: 'whisker_definition',
    label: 'Whisker Definition',
    category: 'Pets/Animals',
    applicableSubCategories: ['Pet Portrait'],
    description: 'Define whiskers clearly'
  },
  {
    aspect: 'breed_characteristic_emphasis',
    label: 'Breed Characteristics',
    category: 'Pets/Animals',
    applicableSubCategories: ['Breed Detail'],
    description: 'Emphasize breed-specific features'
  },
  {
    aspect: 'motion_clarity',
    label: 'Motion Clarity',
    category: 'Pets/Animals',
    applicableSubCategories: ['Action'],
    description: 'Freeze and clarify pet motion'
  },
  {
    aspect: 'pet_expression_clarity',
    label: 'Expression Clarity',
    category: 'Pets/Animals',
    applicableSubCategories: ['Pet Portrait', 'Owner+Pet'],
    description: 'Enhance pet facial expression'
  },
];

/**
 * Get specialized aspects for a given subcategory
 */
export function getSpecializedAspectsForSubCategory(
  category: string,
  subCategory: string
): SpecializedAspect[] {
  return SPECIALIZED_ASPECTS.filter(aspect =>
    aspect.category === category &&
    aspect.applicableSubCategories.includes(subCategory)
  );
}

/**
 * Get all aspect names for a subcategory (for prompt generation)
 */
export function getSpecializedAspectNames(
  category: string,
  subCategory: string
): string[] {
  const aspects = getSpecializedAspectsForSubCategory(category, subCategory);
  return aspects.map(a => a.aspect);
}

/**
 * Get combined aspect pool (specialized + generic) for a subcategory
 */
export function getCombinedAspectPool(
  category: string,
  subCategory: string
): { specialized: string[]; generic: string[] } {
  const specialized = getSpecializedAspectNames(category, subCategory);

  const generic = [
    // Lighting (toujours disponible)
    'dynamic_lighting', 'soft_lighting', 'studio_lighting', 'golden_hour',
    'dramatic_lighting', 'natural_lighting',
    // Color (toujours disponible)
    'vibrant_colors', 'color_balance', 'warm_tones', 'cool_tones',
    'saturation_boost', 'color_enhancement',
    // Detail (toujours disponible)
    'detail_enhancement', 'sharpness_boost', 'clarity_improvement',
    // Background (toujours disponible)
    'background_clarity', 'depth_enhancement', 'bokeh_effect', 'professional_background'
  ];

  return { specialized, generic };
}
```

---

## 📝 PHASE 3 : DIRECTIVES SPÉCIFIQUES

### Fichier à modifier : `supabase/functions/_shared/promptGenerator.ts`

**Fonction** : `buildSubCategoryModeDirectives()` (ligne 171)

**Stratégie** : Étendre avec TOUS les cas manquants

```typescript
function buildSubCategoryModeDirectives(
  subCategory: string,
  intensityMode: string,
  derivatives: string[],
  language: string
): string {
  let directives = '🎯 DIRECTIVES SPÉCIFIQUES:\n';

  // ========== EXISTANTS (NE PAS MODIFIER) ==========
  // [Code actuel pour Background, Outfit, etc.]

  // ========== NOUVEAUX - SELFIE/PORTRAIT ==========
  if (subCategory === 'Hairstyle' || subCategory === 'Cheveux') {
    directives += '💇 HAIR FOCUS:\n';
    directives += 'CRITICAL: Prioritize hair-specific improvements\n';
    directives += '- Hair definition and strand separation\n';
    directives += '- Natural hair shine and healthy appearance\n';
    directives += '- Hair texture enhancement (curly/straight/wavy)\n';
    directives += '- Hair color richness and depth\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC hair volume boost\n';
      directives += '- STRONG hair color vibrance\n';
    }
    directives += '- PRESERVE: Face and facial features (NO changes)\n';
  }

  if (subCategory === 'Face' || subCategory === 'Visage') {
    directives += '👤 FACE FOCUS:\n';
    directives += 'CRITICAL: Prioritize facial clarity and skin quality\n';
    directives += '- Facial clarity and definition\n';
    directives += '- Subtle skin smoothing (preserve texture)\n';
    directives += '- Even skin tone (reduce redness/discoloration)\n';
    directives += '- Natural skin glow and radiance\n';
    if (intensityMode === 'intense') {
      directives += '- STRONG skin refinement\n';
    } else {
      directives += '- SUBTLE skin refinement (naturalness priority)\n';
    }
    directives += '- PRESERVE: Facial identity and features\n';
  }

  if (subCategory === 'Make-up' || subCategory === 'Maquillage') {
    directives += '💄 MAKE-UP FOCUS:\n';
    directives += 'CRITICAL: Enhance makeup visibility and definition\n';
    directives += '- Makeup color vibrance (lips, eyes)\n';
    directives += '- Eye definition and clarity\n';
    directives += '- Eyebrow sharpness\n';
    directives += '- Skin tone balance\n';
    if (intensityMode === 'intense') {
      directives += '- DRAMATIC makeup enhancement\n';
    }
    directives += '- PRESERVE: Facial features and identity\n';
  }

  // [Continuer pour TOUTES les autres sous-catégories...]
  // Fashion, Food, Products, Pets, etc.

  // Derivative-specific directives (GARDER EXISTANT)
  if (derivatives.length > 0) {
    directives += '\n📱 USAGE SPÉCIFIQUE:\n';
    // [Code existant]
  }

  return directives;
}
```

---

## 🔗 PHASE 4 : INTÉGRATION DANS SYSTEM PROMPT

### Fichier à modifier : `supabase/functions/prepare-variant-strategies/index.ts`

**Ligne ~317** : Modifier l'Aspect Pool

```typescript
// AVANT (générique)
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting...
- **Color**: vibrant_colors, color_balance, warm_tones...
- **Detail**: detail_enhancement, sharpness_boost...
- **Background**: background_clarity, depth_enhancement...

// APRÈS (contextualisé)
${(() => {
  const { specialized, generic } = getCombinedAspectPool(category, subCategory);

  if (specialized.length > 0) {
    return `
**ASPECT POOL - PRIORITIZE SPECIALIZED ASPECTS:**

🎯 **SPECIALIZED FOR "${subCategory}" (USE AT LEAST 2-3 PER STRATEGY):**
${specialized.map(a => `- ${a}`).join('\n')}

📋 **GENERIC ASPECTS (use as secondary support):**
- **Lighting**: ${generic.filter(g => g.includes('lighting')).join(', ')}
- **Color**: ${generic.filter(g => g.includes('color') || g.includes('tone')).join(', ')}
- **Detail**: ${generic.filter(g => g.includes('detail') || g.includes('sharp') || g.includes('clarity')).join(', ')}
- **Background**: ${generic.filter(g => g.includes('background') || g.includes('depth') || g.includes('bokeh')).join(', ')}
`;
  } else {
    // Fallback si pas d'aspects spécialisés
    return `
**ASPECT POOL - Choose from these categories:**
- **Lighting**: dynamic_lighting, soft_lighting, studio_lighting...
- **Color**: vibrant_colors, color_balance, warm_tones...
- **Detail**: detail_enhancement, sharpness_boost...
- **Background**: background_clarity, depth_enhancement...
`;
  }
})()}
```

**Ajouter validation** (après ligne 1010)

```typescript
// ✅ VALIDATION: Check that strategies use specialized aspects
if (subCategory) {
  const specializedAspects = getSpecializedAspectNames(category, subCategory);

  if (specializedAspects.length > 0) {
    strategies.forEach((strategy: any, idx: number) => {
      const strategyAspects = strategy.combinedAspects?.map((a: any) =>
        typeof a === 'string' ? a : a.aspect
      ) || [];

      const specializedCount = strategyAspects.filter((aspect: string) =>
        specializedAspects.includes(aspect)
      ).length;

      if (specializedCount < 2) {
        console.warn(`⚠️ Strategy ${idx + 1} for "${subCategory}" has only ${specializedCount} specialized aspects (expected >= 2)`);
        console.warn(`   Aspects used: ${strategyAspects.join(', ')}`);
        console.warn(`   Available specialized: ${specializedAspects.join(', ')}`);
      } else {
        console.log(`✅ Strategy ${idx + 1} for "${subCategory}" has ${specializedCount} specialized aspects - GOOD!`);
      }
    });
  }
}
```

---

## 📊 RÉSULTATS ATTENDUS

### Exemple : Selfie → Hairstyle → LinkedIn

**Avant (système incomplet)** :
- Poids : P:55%, A:28%, T:14%, Th:3% (fallback générique)
- Aspects : lighting, color, detail, background (génériques)
- Résultat : 4 stratégies identiques avec lighting+color+detail+background

**Après (système complet)** :
- Poids : P:55%, A:32%, T:16%, Th:3% (modulation Hairstyle: +0.04 aesthetic, +0.02 technical; LinkedIn: +0.15 preservation, -0.10 aesthetic)
- Aspects spécialisés : hair_definition, hair_shine, hair_volume_boost, hair_texture_enhancement, hair_color_vibrance, flyaway_reduction
- Aspects génériques secondaires : soft_lighting, natural_lighting, warm_tones, clarity_improvement
- Résultat : 4 stratégies DISTINCTES ciblant cheveux avec différentes combinaisons

**Stratégie 1** : hair_definition + hair_shine + soft_lighting
**Stratégie 2** : hair_volume_boost + hair_texture_enhancement + natural_lighting
**Stratégie 3** : hair_color_vibrance + flyaway_reduction + warm_tones
**Stratégie 4** : hair_definition + hair_volume_boost + clarity_improvement

---

## 🎯 ORDRE D'IMPLÉMENTATION

### Étape 1 (30 min) : Modulations
- Ajouter 23-24 modulations manquantes dans weightGenerator.ts
- Tester avec logs : vérifier que les poids changent selon sous-catégorie

### Étape 2 (2h) : Aspects Spécialisés
- Créer specializedAspects.ts avec ~60-80 aspects
- Implémenter fonctions de lookup

### Étape 3 (1h) : Directives
- Étendre buildSubCategoryModeDirectives() pour 25 sous-catégories

### Étape 4 (1h) : Intégration
- Modifier system prompt pour inclure aspects spécialisés
- Ajouter validation post-génération

### Étape 5 (30 min) : Tests
- Selfie → Hairstyle → LinkedIn
- Selfie → Face → Dating
- Fashion → Accessories → Social Media
- Food → Drink → Restaurant Menu
- Pets → Pet Portrait → Social Media

---

**PRÊT POUR IMPLÉMENTATION** ?
