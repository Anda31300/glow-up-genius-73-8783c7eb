/**
 * 🎬 SCENE ARCHETYPES REGISTRY v11.0
 * ════════════════════════════════════════════════════════════════════════════
 * Central registry that maps Category → Derivative → SceneArchetype[]
 * Each archetype is a COMPLETE coherent scene package (11 dimensions).
 *
 * 8 categories matching the existing DERIVATIVE_COMPONENTS structure.
 * Import structure: One file per category for maintainability.
 * ════════════════════════════════════════════════════════════════════════════
 */

import type { SceneArchetype } from '../creativeZoneSystem.ts';

// Category archetype imports (8 categories = 8 files)
import { PORTRAIT_ARCHETYPES } from './portrait.ts';
import { COUPLE_ARCHETYPES } from './couple.ts';
import { FASHION_ARCHETYPES } from './fashion.ts';
import { FOOD_ARCHETYPES } from './food.ts';
import { PRODUCTS_ARCHETYPES } from './products.ts';
import { PETS_ARCHETYPES } from './pets.ts';
import { ARCHITECTURE_ARCHETYPES } from './architecture.ts';
import { NATURE_ARCHETYPES } from './nature.ts';

/**
 * 🗺️ Master registry: Category → Derivative → SceneArchetype[]
 */
export const SCENE_ARCHETYPES_BY_CATEGORY: Record<string, Record<string, SceneArchetype[]>> = {
  PORTRAIT: PORTRAIT_ARCHETYPES,
  COUPLE: COUPLE_ARCHETYPES,
  FASHION: FASHION_ARCHETYPES,
  FOOD: FOOD_ARCHETYPES,
  PRODUCTS: PRODUCTS_ARCHETYPES,
  PETS: PETS_ARCHETYPES,
  ARCHITECTURE: ARCHITECTURE_ARCHETYPES,
  NATURE: NATURE_ARCHETYPES,
};

/**
 * 🔍 Get archetypes for a specific category + derivative
 * Returns undefined if no archetypes exist (triggers legacy fallback)
 */
export function getArchetypesForDerivative(
  category: string,
  derivative: string
): SceneArchetype[] | undefined {
  const cat = category.toUpperCase();
  const deriv = derivative.toUpperCase();
  const categoryArchetypes = SCENE_ARCHETYPES_BY_CATEGORY[cat];
  if (!categoryArchetypes) return undefined;
  return categoryArchetypes[deriv] || categoryArchetypes['DEFAULT'] || undefined;
}
