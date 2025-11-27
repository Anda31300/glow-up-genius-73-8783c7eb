# 🎨 PHASE 3 : ASPECTS SPÉCIALISÉS - RÉSUMÉ D'IMPLÉMENTATION

**Fichier à créer** : `supabase/functions/_shared/specializedAspects.ts`

---

## 📊 STATISTIQUES DES ASPECTS SPÉCIALISÉS

### Par Catégorie

| Catégorie | Sous-catégories | Aspects spécialisés | Total aspects |
|-----------|----------------|---------------------|---------------|
| **Selfie/Portrait** | 7 | 6-8 par sous-cat | ~42 aspects |
| **Couple/Group** | 4 | 5-6 par sous-cat | ~22 aspects |
| **Fashion** | 6 | 5-7 par sous-cat | ~36 aspects |
| **Food** | 6 | 5-8 par sous-cat | ~38 aspects |
| **Products** | 4 | 6-7 par sous-cat | ~26 aspects |
| **Pets** | 4 | 6-8 par sous-cat | ~28 aspects |
| **Creative Art** | 4 | 5-6 par sous-cat | ~22 aspects |
| **Nature** | 4 | 4-6 par sous-cat | ~20 aspects |
| **Architecture** | 4 | 5-6 par sous-cat | ~22 aspects |
| **Events** | 4 | 4-5 par sous-cat | ~18 aspects |
| **Sports** | 4 | 5-6 par sous-cat | ~22 aspects |
| **Ads** | 4 | 5-7 par sous-cat | ~24 aspects |

**TOTAL ESTIMÉ** : **~320 aspects spécialisés**

---

## 🔑 ASPECTS CLÉS PAR CATÉGORIE

### SELFIE/PORTRAIT (~42 aspects)
**Hairstyle (6)** : hair_definition, hair_shine, hair_volume_boost, hair_texture, hair_color_vibrance, flyaway_control

**Face (7)** : facial_clarity, skin_smoothness, skin_tone_balance, pore_refinement, natural_glow, facial_symmetry, eye_enhancement

**Make-up (6)** : makeup_color_vibrance, lip_color, eye_makeup, eyebrow_definition, blush_enhancement, contour_definition

**Outfit (6)** : fabric_texture, clothing_contrast, pattern_clarity, garment_detail, clothing_color_pop, fabric_sheen

**Upper Body (4)** : posture_enhancement, shoulder_definition + hérite face/outfit

**Full Body (3)** : body_proportion, full_composition, silhouette_clarity

**Full Image (applies many from above)**

### FASHION (~36 aspects)
**Full Outfit (7)** : garment_fit, outfit_cohesion, style_balance, complete_look, fashion_harmony, layering_definition, full_outfit_impact

**Upper/Lower (5 each)** : garment_shape, fabric_drape, clothing_structure, fit_enhancement, material_definition

**Flat Lay (6)** : flat_composition, product_arrangement, overhead_lighting, flat_styling, color_coordination, detail_visibility

**Accessories (6)** : accessory_highlight, jewelry_sparkle, metal_shine, leather_texture, accessory_detail, accent_pop

**Footwear (7)** : shoe_detail, footwear_texture, sole_clarity, lace_definition, shoe_shine, material_quality, footwear_shape

### FOOD (~38 aspects)
**Full Dish (8)** : appetizing_look, plating_composition, food_color, texture_definition, garnish_enhancement, freshness_boost, dish_presentation, steam_effect

**Close-up (6)** : macro_detail, texture_sharpness, ingredient_clarity, surface_definition, close_texture, detail_precision

**Drink (7)** : liquid_clarity, bubble_definition, glass_sparkle, condensation, drink_color, ice_clarity, beverage_appeal

**Dessert (7)** : dessert_appeal, sweetness_visual, frosting_definition, topping_clarity, dessert_texture, indulgence_look, pastry_detail

**Ingredients (6)** : ingredient_freshness, natural_color, raw_texture, ingredient_clarity, organic_look, ingredient_detail

**Table Setting (4)** : setting_harmony, table_composition, context_enhancement, dining_ambiance

### PRODUCTS (~26 aspects)
**Full Product (7)** : product_identity, logo_clarity, product_detail, material_texture, product_shape, brand_visibility, product_quality

**Close-up (6)** : macro_product, detail_sharpness, material_close, texture_precision, micro_detail, close_quality

**Packaging (7)** : packaging_clarity, label_readability, barcode_visibility, box_sharpness, print_quality, package_detail, seal_clarity

**Lifestyle (6)** : contextual_harmony, usage_demonstration, lifestyle_appeal, product_in_context, real_life_look, authentic_use

### PETS (~28 aspects)
**Pet Portrait (8)** : fur_texture, fur_shine, eye_sparkle, nose_detail, whisker_definition, pet_expression, animal_clarity, pet_character

**Owner+Pet (6)** : bond_emphasis, interaction_clarity, dual_focus, connection_visual, pet_owner_harmony, relationship_highlight

**Action (7)** : motion_freeze, action_clarity, dynamic_composition, movement_definition, athletic_capture, motion_sharpness, energy_capture

**Breed Detail (7)** : breed_features, coat_pattern, marking_clarity, breed_characteristics, distinctive_traits, pure_breed_emphasis, physical_specifics

### CREATIVE ART (~22 aspects)
**Full Scene (6)** : artistic_impact, creative_composition, scene_drama, artistic_vision, creative_freedom, visual_storytelling

**Detail (5)** : artistic_detail, texture_artistry, micro_artistry, detail_impact, fine_details

**Medium-specific (6)** : medium_enhancement, technique_clarity, medium_characteristics, artistic_medium, style_coherence, artistic_technique

**Texture (5)** : surface_texture, tactile_visual, texture_depth, material_feel, texture_richness

### NATURE (~20 aspects)
**Full View (5)** : landscape_grandeur, scenic_beauty, vista_enhancement, natural_expanse, landscape_drama

**Landmark (5)** : monument_clarity, landmark_definition, structural_detail, iconic_emphasis, architectural_nature

**Scenic Detail (5)** : nature_detail, natural_texture, organic_patterns, detail_beauty, natural_precision

**Golden Hour (5)** : golden_light, warm_glow, magic_hour, sunset_enhancement, sunrise_beauty

### ARCHITECTURE (~22 aspects)
**Exterior (6)** : building_structure, architectural_lines, facade_clarity, exterior_detail, building_presence, structural_integrity

**Interior Room (5)** : room_ambiance, interior_lighting, space_definition, interior_harmony, room_clarity

**Detail (6)** : architectural_detail, structural_precision, design_element, architectural_texture, construction_detail, design_clarity

**Staging (5)** : interior_staging, space_presentation, designed_look, styled_interior, curated_space

### EVENTS (~18 aspects)
**Group Shot (5)** : event_group, crowd_harmony, group_event_clarity, collective_presence, event_unity

**Couple Highlight (5)** : couple_focus, romantic_emphasis, pair_harmony, couple_moment, duo_clarity

**Speaker (4)** : speaker_presence, presentation_clarity, stage_focus, professional_speaker

**Candids (4)** : natural_moment, spontaneous_capture, authentic_emotion, candid_clarity

### SPORTS (~22 aspects)
**Action Shot (7)** : athletic_freeze, motion_capture, sports_dynamic, action_clarity, performance_freeze, athletic_precision, movement_sharpness

**Pose/Form (5)** : athletic_form, body_position, technique_clarity, form_definition, athletic_posture

**Equipment (5)** : gear_detail, equipment_clarity, sports_gear, tool_sharpness, equipment_definition

**Progress (5)** : transformation_visual, progress_comparison, before_after, improvement_show, development_clarity

### ADS/MARKETING (~24 aspects)
**Product Ad (7)** : commercial_impact, ad_appeal, product_hero, marketing_visual, attention_grab, commercial_quality, ad_professional

**Lifestyle (6)** : lifestyle_appeal, aspirational_look, real_life_luxury, lifestyle_story, contextual_marketing, authentic_lifestyle

**Banner (6)** : banner_impact, horizontal_composition, ad_banner_clarity, wide_format, banner_attention, display_quality

**Story/Vertical (5)** : vertical_composition, mobile_optimized, story_format, vertical_impact, scroll_stopper

---

## 🛠️ STRUCTURE DU FICHIER

Le fichier `specializedAspects.ts` contiendra :

1. **Interface TypeScript** pour les aspects
2. **Arrays par catégorie** (12 arrays)
3. **Fonction de lookup** `getSpecializedAspectsForSubCategory()`
4. **Fonction de noms** `getSpecializedAspectNames()`
5. **Fonction d'aspect pool combiné** `getCombinedAspectPool()`

---

## 📝 EXEMPLE D'UTILISATION

```typescript
import { getSpecializedAspectNames, getCombinedAspectPool } from './specializedAspects.ts';

// Get specialized aspects for Hairstyle
const hairAspects = getSpecializedAspectNames('Selfie/Portrait', 'Hairstyle');
// Returns: ['hair_definition', 'hair_shine', 'hair_volume_boost', ...]

// Get combined pool (specialized + generic)
const pool = getCombinedAspectPool('Selfie/Portrait', 'Hairstyle');
// Returns: {
//   specialized: ['hair_definition', 'hair_shine', ...],
//   generic: ['dynamic_lighting', 'soft_lighting', ...]
// }
```

---

## 🎯 IMPACT SUR LE SYSTEM PROMPT

Avec ces aspects, le system prompt devient :

```
**ASPECT POOL FOR "Hairstyle":**

🎯 SPECIALIZED (USE AT LEAST 2-3 PER STRATEGY):
- hair_definition
- hair_shine
- hair_volume_boost
- hair_texture_enhancement
- hair_color_vibrance
- flyaway_control

📋 GENERIC (secondary support):
- Lighting: dynamic_lighting, soft_lighting, studio_lighting
- Color: vibrant_colors, color_balance, warm_tones
- Detail: detail_enhancement, sharpness_boost
- Background: background_clarity, depth_enhancement
```

Gemini recevra maintenant **des aspects pertinents** et sera **guidé** vers des stratégies spécialisées.

---

## ✅ PROCHAINES ÉTAPES

1. **Je vais créer le fichier TypeScript complet** avec les ~320 aspects
2. **Tu valides** la structure et les aspects
3. **Phase 4** : Extension de `buildSubCategoryModeDirectives()`
4. **Phase 5** : Intégration dans le system prompt

**Veux-tu que je génère le fichier TypeScript complet maintenant ?**
