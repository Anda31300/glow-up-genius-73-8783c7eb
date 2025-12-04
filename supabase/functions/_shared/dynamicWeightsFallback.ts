/**
 * DYNAMIC WEIGHTS FALLBACK - Plan C
 *
 * Système de génération intelligente pour cas ultra-edge où aucune clé n'existe.
 * Utilisé uniquement en dernier recours par renderIntensityMatrix.ts
 *
 * Principe: Analyser sémantiquement la sous-catégorie/dérivé et dériver des poids
 * à partir des patterns existants dans weightGenerator.ts
 */

import { ContextualWeights } from "./contextualWeights.ts";

export interface SubCategoryProfile {
  type: 'identity-focus' | 'technical-focus' | 'aesthetic-focus' | 'composition-focus';
  preservationDelta: number;  // -0.15 to +0.15
  aestheticDelta: number;
  technicalDelta: number;
  themeDelta: number;
}

/**
 * 🧠 ANALYSE SÉMANTIQUE: Inférer le type de focus d'une sous-catégorie
 *
 * Basé sur les patterns observés dans SUBCATEGORY_MODULATIONS (weightGenerator.ts):
 * - Identity focus: preservation boost (Face +0.10, Pet Portrait +0.09, Breed Detail +0.10)
 * - Technical focus: technical boost (Close-up +0.03, Details +0.04, Action Shot +0.06)
 * - Aesthetic focus: aesthetic boost (Make-up +0.05, Dessert +0.07, Golden Hour +0.08)
 * - Composition focus: balanced adjustments
 */
export function inferSubCategoryProfile(subCategory: string): SubCategoryProfile {
  const lower = subCategory.toLowerCase();

  // ========== IDENTITY FOCUS (preservation boost) ==========
  // Keywords: face, visage, portrait, identit, personne, owner, propriétaire
  if (/(face|visage|portrait|identit|personne|owner|propriétaire|breed|race)/i.test(lower)) {
    // Dérivé de: Face (+0.10), Pet Portrait (+0.09), Breed Detail (+0.10)
    return {
      type: 'identity-focus',
      preservationDelta: +0.09,   // Moyenne: 0.096
      aestheticDelta: +0.02,      // Légère compensation aesthetic
      technicalDelta: +0.02,      // Légère compensation technical
      themeDelta: 0               // Neutre
    };
  }

  // ========== TECHNICAL FOCUS (technical boost) ==========
  // Keywords: close-up, gros plan, detail, détail, netteté, sharp, action, freeze, motion
  if (/(close-up|gros plan|detail|détail|nettet|sharp|action|freeze|motion|équipement|equipment)/i.test(lower)) {
    // Dérivé de: Close-up (+0.03), Details (+0.04), Action Shot (+0.06)
    return {
      type: 'technical-focus',
      preservationDelta: +0.02,   // Légère préservation
      aestheticDelta: +0.02,      // Légère aesthetic
      technicalDelta: +0.05,      // Moyenne: 0.043
      themeDelta: 0               // Neutre
    };
  }

  // ========== AESTHETIC FOCUS (aesthetic boost) ==========
  // Keywords: styling, makeup, maquillage, dessert, golden hour, staging, mise en scène, banner
  if (/(styling|makeup|maquillage|dessert|golden|staging|mise en scène|banner|bannière|lifestyle|ambiance)/i.test(lower)) {
    // Dérivé de: Make-up (+0.05), Dessert (+0.07), Golden Hour (+0.08), Banner (+0.10)
    return {
      type: 'aesthetic-focus',
      preservationDelta: +0.01,   // Légère préservation
      aestheticDelta: +0.07,      // Moyenne: 0.075
      technicalDelta: +0.02,      // Légère compensation
      themeDelta: 0               // Neutre
    };
  }

  // ========== COMPOSITION FOCUS (balanced) ==========
  // Keywords: composition, group, groupe, scene, scène, full, complet, view, vue
  if (/(composition|group|groupe|scene|scène|full|complet|view|vue|complete|entier)/i.test(lower)) {
    // Dérivé de: Group Composition (+0.04 preservation, +0.02 theme)
    return {
      type: 'composition-focus',
      preservationDelta: +0.03,
      aestheticDelta: +0.02,
      technicalDelta: 0,
      themeDelta: +0.02
    };
  }

  // ========== DEFAULT FALLBACK (neutral) ==========
  // Si aucun keyword ne matche, appliquer des ajustements très subtils
  return {
    type: 'composition-focus',
    preservationDelta: 0,
    aestheticDelta: +0.02,  // Légère aesthetic par défaut
    technicalDelta: 0,
    themeDelta: 0
  };
}

/**
 * 🧠 ANALYSE SÉMANTIQUE: Inférer le type de focus d'un dérivé
 *
 * Basé sur les patterns observés dans DERIVATIVE_MODULATIONS (weightGenerator.ts):
 * - High identity: LinkedIn (+0.15), Dating Apps (+0.12), Professional (+0.10)
 * - High aesthetic: Social Media (+0.08), Instagram (+0.10), Editorial (+0.10)
 * - High technical: E-commerce (+0.05 tech), Product Photography (+0.08 tech)
 */
export function inferDerivativeProfile(derivative: string): SubCategoryProfile {
  const lower = derivative.toLowerCase();

  // ========== HIGH IDENTITY DERIVATIVES ==========
  // Keywords: linkedin, professional, professionnel, dating, rencontre, corporate
  if (/(linkedin|professional|professionnel|dating|rencontre|corporate)/i.test(lower)) {
    // Dérivé de: LinkedIn (+0.15), Dating Apps (+0.12), Professional (+0.10)
    return {
      type: 'identity-focus',
      preservationDelta: +0.12,   // Moyenne: 0.123
      aestheticDelta: 0,          // Neutre ou léger négatif
      technicalDelta: +0.02,      // Légère compensation
      themeDelta: -0.05           // Réduction theme
    };
  }

  // ========== HIGH AESTHETIC DERIVATIVES ==========
  // Keywords: social, instagram, tiktok, editorial, blog, ads, pub, advertisement
  if (/(social|instagram|tiktok|facebook|editorial|blog|ads?|pub|advertisement|marketing)/i.test(lower)) {
    // Dérivé de: Instagram (+0.10), Editorial (+0.10), Social Media (+0.08)
    return {
      type: 'aesthetic-focus',
      preservationDelta: -0.03,   // Légère réduction
      aestheticDelta: +0.09,      // Moyenne: 0.093
      technicalDelta: +0.01,      // Légère compensation
      themeDelta: -0.02           // Légère réduction
    };
  }

  // ========== HIGH TECHNICAL DERIVATIVES ==========
  // Keywords: e-commerce, amazon, product photography, catalog, catalogue
  if (/(e-commerce|amazon|etsy|marketplace|product photo|catalog|catalogue)/i.test(lower)) {
    // Dérivé de: E-commerce (+0.10 pres, +0.05 tech), Amazon (+0.12 pres, +0.06 tech)
    return {
      type: 'technical-focus',
      preservationDelta: +0.08,   // Produit reconnaissable
      aestheticDelta: +0.01,      // Légère aesthetic
      technicalDelta: +0.05,      // Moyenne: 0.055
      themeDelta: -0.02           // Légère réduction
    };
  }

  // ========== VACATION/LEISURE DERIVATIVES ==========
  // Keywords: vacation, vacances, travel, voyage, leisure, loisir
  if (/(vacation|vacances|vacaciones|urlaub|férias|vacanza|travel|voyage|leisure|loisir)/i.test(lower)) {
    // Dérivé de: Vacation (+0.10 aesthetic, +0.03 preservation)
    return {
      type: 'aesthetic-focus',
      preservationDelta: +0.03,
      aestheticDelta: +0.10,
      technicalDelta: -0.02,
      themeDelta: -0.03
    };
  }

  // ========== DEFAULT FALLBACK (neutral minimal) ==========
  return {
    type: 'composition-focus',
    preservationDelta: 0,
    aestheticDelta: +0.03,  // Légère aesthetic par défaut
    technicalDelta: 0,
    themeDelta: 0
  };
}

/**
 * 🎯 GÉNÉRATION DYNAMIQUE: Appliquer les deltas au contexte de base
 *
 * Utilisé uniquement si aucune clé n'existe dans renderIntensityMatrix
 */
export function generateDynamicWeights(
  baseWeights: ContextualWeights,
  subCategory?: string,
  derivative?: string
): ContextualWeights {
  let result = { ...baseWeights };

  // Apply subcategory deltas
  if (subCategory) {
    const subProfile = inferSubCategoryProfile(subCategory);
    result = applyDeltas(result, subProfile);
    console.log(`[DynamicFallback] SubCategory "${subCategory}" → ${subProfile.type} (P:${subProfile.preservationDelta >= 0 ? '+' : ''}${subProfile.preservationDelta}, A:${subProfile.aestheticDelta >= 0 ? '+' : ''}${subProfile.aestheticDelta}, T:${subProfile.technicalDelta >= 0 ? '+' : ''}${subProfile.technicalDelta})`);
  }

  // Apply derivative deltas (cumulative)
  if (derivative) {
    const derivProfile = inferDerivativeProfile(derivative);
    result = applyDeltas(result, derivProfile);
    console.log(`[DynamicFallback] Derivative "${derivative}" → ${derivProfile.type} (P:${derivProfile.preservationDelta >= 0 ? '+' : ''}${derivProfile.preservationDelta}, A:${derivProfile.aestheticDelta >= 0 ? '+' : ''}${derivProfile.aestheticDelta}, T:${derivProfile.technicalDelta >= 0 ? '+' : ''}${derivProfile.technicalDelta})`);
  }

  // Normalize and validate
  result = normalizeWeights(result);
  result = validateWeights(result);

  console.log(`[DynamicFallback] ✅ Final weights: P:${(result.preservation * 100).toFixed(0)}% A:${(result.aesthetic * 100).toFixed(0)}% T:${(result.technical * 100).toFixed(0)}% Th:${(result.theme * 100).toFixed(0)}%`);

  return result;
}

/**
 * Appliquer les deltas d'un profile
 */
function applyDeltas(base: ContextualWeights, profile: SubCategoryProfile): ContextualWeights {
  return {
    preservation: base.preservation + profile.preservationDelta,
    aesthetic: base.aesthetic + profile.aestheticDelta,
    technical: base.technical + profile.technicalDelta,
    theme: base.theme + profile.themeDelta
  };
}

/**
 * Normaliser les poids pour que la somme = 1.0
 */
function normalizeWeights(weights: ContextualWeights): ContextualWeights {
  // Clamp negative values AVANT normalisation
  const clamped = {
    preservation: Math.max(0.05, weights.preservation), // Min 5%
    aesthetic: Math.max(0.05, weights.aesthetic),       // Min 5%
    technical: Math.max(0.05, weights.technical),       // Min 5%
    theme: Math.max(0.02, weights.theme)                // Min 2%
  };

  const sum = clamped.preservation + clamped.aesthetic + clamped.technical + clamped.theme;

  // Safety check
  if (sum === 0) {
    console.error('[DynamicFallback] ⚠️ All weights were zero, using defaults');
    return { preservation: 0.30, aesthetic: 0.35, technical: 0.25, theme: 0.10 };
  }

  return {
    preservation: clamped.preservation / sum,
    aesthetic: clamped.aesthetic / sum,
    technical: clamped.technical / sum,
    theme: clamped.theme / sum
  };
}

/**
 * Valider et clamp les poids finaux
 */
function validateWeights(weights: ContextualWeights): ContextualWeights {
  // Clamp dans des ranges raisonnables
  const clamped = {
    preservation: Math.max(0.05, Math.min(0.80, weights.preservation)),
    aesthetic: Math.max(0.05, Math.min(0.70, weights.aesthetic)),
    technical: Math.max(0.05, Math.min(0.50, weights.technical)),
    theme: Math.max(0.02, Math.min(0.30, weights.theme))
  };

  // Re-normalize si clamping a changé la somme
  const sum = clamped.preservation + clamped.aesthetic + clamped.technical + clamped.theme;
  if (Math.abs(sum - 1.0) > 0.001) {
    return {
      preservation: clamped.preservation / sum,
      aesthetic: clamped.aesthetic / sum,
      technical: clamped.technical / sum,
      theme: clamped.theme / sum
    };
  }

  return clamped;
}
