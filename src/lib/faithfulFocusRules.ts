/**
 * v16.3: Faithful Mode focus rules — extracted from FaithfulModePopup.tsx
 * Used by CategorySelector for inline filtering (grayed badges + dynamic warning)
 */

/**
 * Faithful Mode restrictions per category
 * - Selfie/Portrait: Full Image, Make-up, Hairstyle, Background
 * - Couple/Group: Full Image, Group Composition, Background
 * - All other categories: Full Image, Background only
 */
export const FAITHFUL_ALLOWED_FOCUS: Record<string, number[]> = {
  selfie: [0, 5, 6],   // Full Image (0), Make-up (5), Hairstyle (6) + Background (added dynamically)
  couple: [0, 3],      // Full Image (0) + Group Composition (3) + Background
  fashion: [0],        // Full Image only + Background
  food: [0],           // Full Image only + Background
  products: [0],       // Full Image only + Background
  creative: [0],       // Full Image only + Background
  nature: [0],         // Full Image only + Background
  architecture: [0],   // Full Image only + Background
  events: [0],         // Full Image only + Background
  sports: [0],         // Full Image only + Background
  pets: [0],           // Full Image only + Background
  ads: [0],            // Full Image only + Background
};

const FULL_IMAGE_EQUIVALENTS = [
  'Full Image', 'Image complète', 'Photo Complète', 'Imagen completa',
  'Vollbild', 'Imagem completa', 'Immagine completa'
];

const MAKEUP_EQUIVALENTS = [
  'Make-up', 'Makeup', 'Maquillage'
];

const HAIRSTYLE_EQUIVALENTS = [
  'Hairstyle', 'Coiffure', 'Peinado', 'Frisur', 'Penteado', 'Acconciatura'
];

const BACKGROUND_EQUIVALENTS = [
  'Background', 'Arrière-plan', 'Fondo', 'Hintergrund', 'Fundo', 'Sfondo'
];

const GROUP_COMPOSITION_EQUIVALENTS = [
  'Group Composition', 'Composition de groupe', 'Composición grupal',
  'Gruppenkomposition', 'Composição de grupo', 'Composizione di gruppo'
];

/**
 * Check if a focus option is valid for Faithful mode in a given category
 */
export function isFocusValidForFaithful(
  category: string,
  focus: string,
  t: (key: string) => string
): boolean {
  const subCategories = (t(`category.subCategories.${category}`) as string[]) || [];
  const allowedIndices = FAITHFUL_ALLOWED_FOCUS[category] || [0];
  const focusLower = focus.toLowerCase();

  // Background is always allowed
  if (BACKGROUND_EQUIVALENTS.some(bg => bg.toLowerCase() === focusLower)) {
    return true;
  }

  // Full Image (index 0) is always allowed
  if (allowedIndices.includes(0) && FULL_IMAGE_EQUIVALENTS.some(fi => fi.toLowerCase() === focusLower)) {
    return true;
  }

  // Selfie: Make-up (index 5)
  if (category === 'selfie') {
    if (allowedIndices.includes(5) && MAKEUP_EQUIVALENTS.some(m => m.toLowerCase() === focusLower)) {
      return true;
    }
    // v27.0: Hairstyle (index 6)
    if (allowedIndices.includes(6) && HAIRSTYLE_EQUIVALENTS.some(h => h.toLowerCase() === focusLower)) {
      return true;
    }
  }

  // Couple: Group Composition (index 3)
  if (category === 'couple') {
    if (allowedIndices.includes(3) && GROUP_COMPOSITION_EQUIVALENTS.some(gc => gc.toLowerCase() === focusLower)) {
      return true;
    }
  }

  // Fallback: check translations
  for (const index of allowedIndices) {
    if (subCategories[index] && subCategories[index].toLowerCase() === focusLower) {
      return true;
    }
  }

  return false;
}

/**
 * Get the list of allowed focus labels for a category in Faithful mode
 */
export function getAllowedFocusLabels(
  category: string,
  t: (key: string) => string
): string[] {
  const subCategories = (t(`category.subCategories.${category}`) as string[]) || [];
  const allowedIndices = FAITHFUL_ALLOWED_FOCUS[category] || [0];
  const labels: string[] = [];

  allowedIndices.forEach(index => {
    if (subCategories[index]) {
      labels.push(subCategories[index]);
    }
  });

  // Always add Background
  const backgroundLabel = (t('manual.areas.background') as string) || 'Background';
  if (!labels.includes(backgroundLabel)) {
    labels.push(backgroundLabel);
  }

  return labels;
}
