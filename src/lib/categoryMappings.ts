/**
 * CATEGORY MAPPINGS - Normalisation linguistique Frontend → Backend
 *
 * Problème résolu: Frontend envoie labels EN/FR selon langue UI,
 * Backend attend clés françaises uniquement.
 *
 * Cette couche normalise TOUT vers français pour garantir match avec contextualWeights.ts
 */

// ============= SOUS-CATÉGORIES =============

export const SUBCATEGORY_MAPPINGS: Record<string, Record<string, string>> = {
  'Selfie/Portrait': {
    // EN → FR
    'Full Image': 'Photo Complète',
    'Face': 'Visage',
    'Upper Body': 'Haut du corps',
    'Full Body': 'Corps entier',
    'Outfit': 'Tenue',
    'Make-up': 'Maquillage',
    'Hairstyle': 'Coiffure',
    'Background': 'Arrière-plan',
    'Lighting': 'Éclairage',
    'Colors': 'Couleurs',
    'Sharpness': 'Netteté/Détails',

    // FR → FR (passthrough)
    'Photo Complète': 'Photo Complète',
    'Image complète': 'Photo Complète', // Alias UI française
    'Visage': 'Visage',
    'Haut du corps': 'Haut du corps',
    'Corps entier': 'Corps entier',
    'Tenue': 'Tenue',
    'Maquillage': 'Maquillage',
    'Coiffure': 'Coiffure',
    'Arrière-plan': 'Arrière-plan',
    'Éclairage': 'Éclairage',
    'Couleurs': 'Couleurs',
    'Netteté/Détails': 'Netteté/Détails'
  },

  'Couple/Group': {
    // EN → FR
    'Full Image': 'Corps entier', // ⚠️ Backend utilise "Full Body" pour couples
    'Faces Only': 'Visages uniquement',
    'Upper Body': 'Haut du corps',
    'Group Composition': 'Composition de groupe',
    'Full Body': 'Corps entier',
    'Background': 'Arrière-plan',

    // FR → FR (passthrough)
    'Image complète': 'Corps entier',
    'Visages uniquement': 'Visages uniquement',
    'Haut du corps': 'Haut du corps',
    'Composition de groupe': 'Composition de groupe',
    'Corps entier': 'Corps entier',
    'Arrière-plan': 'Arrière-plan'
  },

  'Fashion/Outfit': {
    // EN → FR
    'Full Image': 'Photo Complète',
    'Full Outfit': 'Tenue complète',
    'Complete Look': 'Tenue complète', // Alias backend
    'Upper': 'Haut',
    'Lower': 'Bas',
    'Flat Lay': 'Flat Lay',
    'Accessories': 'Accessoires',
    'Footwear': 'Chaussures',
    'Style Enhancement': 'Amélioration de style',
    'Background': 'Arrière-plan',

    // FR → FR (passthrough)
    'Photo Complète': 'Photo Complète',
    'Image complète': 'Photo Complète',
    'Tenue complète': 'Tenue complète',
    'Haut': 'Haut',
    'Bas': 'Bas',
    'Accessoires': 'Accessoires',
    'Chaussures': 'Chaussures',
    'Amélioration de style': 'Amélioration de style',
    'Arrière-plan': 'Arrière-plan',

    // Other languages → FR
    'Imagen completa': 'Photo Complète', // ES
    'Vollbild': 'Photo Complète', // DE
    'Imagem completa': 'Photo Complète', // PT
    'Immagine completa': 'Photo Complète' // IT
  },

  'Food/Beverage': {
    // EN → FR
    'Full Image': 'Photo Complète',
    'Full Dish': 'Plat complet',
    'Food Styling': 'Plat complet', // Alias backend
    'Close-up': 'Gros plan',
    'Drink': 'Boisson',
    'Dessert': 'Dessert',
    'Ingredients': 'Ingrédients',
    'Table Setting': 'Dressage de table',
    'Background': 'Arrière-plan',

    // FR → FR (passthrough)
    'Photo Complète': 'Photo Complète',
    'Image complète': 'Photo Complète',
    'Plat complet': 'Plat complet',
    'Gros plan': 'Gros plan',
    'Boisson': 'Boisson',
    'Dessert': 'Dessert',
    'Ingrédients': 'Ingrédients',
    'Dressage de table': 'Dressage de table',
    'Arrière-plan': 'Arrière-plan',

    // Other languages → FR
    'Imagen completa': 'Photo Complète', // ES
    'Vollbild': 'Photo Complète', // DE
    'Imagem completa': 'Photo Complète', // PT
    'Immagine completa': 'Photo Complète' // IT
  },

  'Products': {
    // EN → FR
    'Full Image': 'Photo Complète',
    'Full Product': 'Produit complet',
    'Close-up': 'Gros plan',
    'Packaging': 'Emballage',
    'Lifestyle/In-use': 'Style de vie/Utilisation',
    'Background': 'Arrière-plan',
    'Lighting': 'Éclairage',

    // FR → FR (passthrough)
    'Photo Complète': 'Photo Complète',
    'Image complète': 'Photo Complète',
    'Produit complet': 'Produit complet',
    'Gros plan': 'Gros plan',
    'Emballage': 'Emballage',
    'Style de vie/Utilisation': 'Style de vie/Utilisation',
    'Arrière-plan': 'Arrière-plan',
    'Éclairage': 'Éclairage',

    // Other languages → FR
    'Imagen completa': 'Photo Complète', // ES
    'Vollbild': 'Photo Complète', // DE
    'Imagem completa': 'Photo Complète', // PT
    'Immagine completa': 'Photo Complète' // IT
  },

  'Pets/Animals': {
    // EN → FR
    'Full Image': 'Photo Complète',
    'Pet Portrait': 'Portrait d\'animal',
    'Full Pet': 'Portrait d\'animal', // Alias backend
    'Owner+Pet': 'Propriétaire+Animal',
    'Action': 'Action',
    'Breed Detail': 'Détail de race',
    'Background': 'Arrière-plan',
    'Lighting': 'Éclairage',

    // FR → FR (passthrough)
    'Photo Complète': 'Photo Complète',
    'Image complète': 'Photo Complète',
    'Portrait d\'animal': 'Portrait d\'animal',
    'Propriétaire+Animal': 'Propriétaire+Animal',
    'Action': 'Action',
    'Détail de race': 'Détail de race',
    'Arrière-plan': 'Arrière-plan',
    'Éclairage': 'Éclairage',

    // Other languages → FR
    'Imagen completa': 'Photo Complète', // ES
    'Vollbild': 'Photo Complète', // DE
    'Imagem completa': 'Photo Complète', // PT
    'Immagine completa': 'Photo Complète' // IT
  },

  'Nature/Landscape': {
    // EN → FR
    'Full Image': 'Photo Complète',
    'Full View': 'Vue Complète',
    'Landmark': 'Monument',
    'Scenic Detail': 'Détail Scénique',
    'Golden Hour': 'Heure Dorée',

    // FR → FR (passthrough)
    'Photo Complète': 'Photo Complète',
    'Image complète': 'Photo Complète',
    'Vue Complète': 'Vue Complète',
    'Vue complète': 'Vue Complète',
    'Monument': 'Monument',
    'Détail Scénique': 'Détail Scénique',
    'Détail pittoresque': 'Détail Scénique',
    'Heure Dorée': 'Heure Dorée',
    'Heure dorée': 'Heure Dorée',

    // Other languages → FR
    'Imagen completa': 'Photo Complète', // ES
    'Vollbild': 'Photo Complète', // DE
    'Imagem completa': 'Photo Complète', // PT
    'Immagine completa': 'Photo Complète' // IT
  }
};

// ============= DÉRIVÉS =============

export const DERIVATIVE_MAPPINGS: Record<string, Record<string, string>> = {
  'Selfie/Portrait': {
    // EN → FR
    'Social Media': 'Réseaux sociaux',
    'Dating Apps': 'Applications de rencontre',
    'Portfolio': 'Portfolio',
    'LinkedIn': 'LinkedIn',
    'Events': 'Événements',
    'Vacation': 'Vacances',
    'Professional': 'Professionnel',
    'Portrait Studio': 'Portrait Studio',
    // 🆕 v2.5.0 - New derivatives
    'CV Photo': 'Photo CV',
    'Resume': 'Photo CV', // Alias
    'Wedding': 'Mariage',
    'Fitness': 'Fitness',
    'Sport': 'Fitness', // Alias
    // 🆕 v7.8.0 - Creative derivatives
    'Cyberpunk': 'Cyberpunk',
    'Supercars': 'Supercars',
    'Party': 'Fête',

    // FR → FR (passthrough)
    'Réseaux sociaux': 'Réseaux sociaux',
    'Applications de rencontre': 'Applications de rencontre',
    'Événements': 'Événements',
    'Vacances': 'Vacances',
    'Professionnel': 'Professionnel',
    'Photo CV': 'Photo CV',
    'Mariage': 'Mariage',
    'Fitness': 'Fitness',
    'Cyberpunk': 'Cyberpunk',
    'Supercars': 'Supercars',
    'Fête': 'Fête',

    // Other languages → FR
    'Fiesta': 'Fête', // ES
    'Festa': 'Fête' // PT/IT
  },

  'Couple/Group': {
    // EN → FR
    'Social Media': 'Réseaux sociaux',
    'Events': 'Événements',
    'Dating': 'Rencontres',
    'Dating Apps': 'Applications de rencontre', // Alias backend
    'Portfolio': 'Portfolio',
    // 🆕 v2.5.0 - New derivatives
    'Wedding': 'Mariage',
    'Family': 'Famille',
    'Family Portrait': 'Famille', // Alias
    // 🆕 v7.8.0 - Creative derivatives
    'Cyberpunk': 'Cyberpunk',
    'Supercars': 'Supercars',
    'Party': 'Fête',

    // FR → FR (passthrough)
    'Réseaux sociaux': 'Réseaux sociaux',
    'Événements': 'Événements',
    'Rencontres': 'Rencontres',
    'Applications de rencontre': 'Applications de rencontre',
    'Mariage': 'Mariage',
    'Famille': 'Famille',
    'Cyberpunk': 'Cyberpunk',
    'Supercars': 'Supercars',
    'Fête': 'Fête',

    // Other languages → FR
    'Fiesta': 'Fête', // ES
    'Festa': 'Fête' // PT/IT
  },

  'Fashion/Outfit': {
    // EN → FR
    'Social Media': 'Réseaux sociaux',
    'Lookbook': 'Lookbook',
    'E-commerce': 'E-commerce',
    'Ads': 'Publicités',
    'Editorial': 'Éditorial',
    // 🆕 v2.5.0 - New derivatives
    'Wedding': 'Mariage',
    'Bridal': 'Mariage', // Alias
    'Fitness': 'Fitness',
    'Sport': 'Fitness', // Alias
    'Sportswear': 'Fitness', // Alias
    'Activewear': 'Fitness', // Alias
    // 🆕 v9.0.1 - Luxury derivative
    'Luxury': 'Luxe',

    // FR → FR (passthrough)
    'Réseaux sociaux': 'Réseaux sociaux',
    'Publicités': 'Publicités',
    'Éditorial': 'Éditorial',
    'Mariage': 'Mariage',
    'Fitness': 'Fitness',
    'Luxe': 'Luxe',

    // Other languages → FR
    'Luxus': 'Luxe', // DE
    'Lujo': 'Luxe', // ES
    'Luxo': 'Luxe', // PT
    'Lusso': 'Luxe' // IT
  },

  'Food/Beverage': {
    // EN → FR
    'Social Media': 'Réseaux sociaux',
    'Restaurant Menu': 'Menu restaurant',
    'Blogging': 'Blog',
    'Ads': 'Publicités',
    // 🆕 v2.5.0 - New derivatives
    'Wedding': 'Mariage',
    'Catering': 'Traiteur',
    'Wedding Catering': 'Mariage', // Alias

    // FR → FR (passthrough)
    'Réseaux sociaux': 'Réseaux sociaux',
    'Menu restaurant': 'Menu restaurant',
    'Blog': 'Blog',
    'Publicités': 'Publicités',
    'Mariage': 'Mariage',
    'Traiteur': 'Traiteur'
  },

  'Products': {
    // EN → FR
    'Marketplace': 'Marketplace',
    'E-commerce': 'E-commerce',
    'Ads': 'Publicités',
    'Catalog': 'Catalogue',
    // 🆕 v2.5.0 - New derivatives
    'Fitness': 'Fitness',
    'Sport': 'Fitness', // Alias
    'Gym Equipment': 'Fitness', // Alias
    'Sports Gear': 'Fitness', // Alias
    // 🆕 v9.0.1 - Luxury derivative
    'Luxury': 'Luxe',
    // 🆕 v16.0 - New derivatives
    'Social Media': 'Réseaux sociaux',
    'Lifestyle': 'Style de vie',

    // FR → FR (passthrough)
    'Publicités': 'Publicités',
    'Catalogue': 'Catalogue',
    'Fitness': 'Fitness',
    'Luxe': 'Luxe',
    'Réseaux sociaux': 'Réseaux sociaux',
    'Style de vie': 'Style de vie',

    // Other languages → FR
    'Luxus': 'Luxe', // DE
    'Lujo': 'Luxe', // ES
    'Luxo': 'Luxe', // PT
    'Lusso': 'Luxe' // IT
  },

  'Pets/Animals': {
    // EN → FR
    'Social Media': 'Réseaux sociaux',
    'Adoption': 'Adoption',
    'Pet Ads': 'Publicités pour animaux',
    // 🆕 v2.5.0 - New derivatives
    'Family': 'Famille',
    'Family Portrait': 'Famille', // Alias
    'Family Pet': 'Famille', // Alias
    // 🆕 v7.8.0 - Creative derivatives
    'Party': 'Fête',
    // 🆕 v16.0 - New derivatives
    'Breeder': 'Éleveur',
    'Memorial': 'Mémorial',
    'Calendar': 'Calendrier',
    'Pet Fashion': 'Mode Animale',

    // FR → FR (passthrough)
    'Réseaux sociaux': 'Réseaux sociaux',
    'Publicités pour animaux': 'Publicités pour animaux',
    'Famille': 'Famille',
    'Fête': 'Fête',
    'Éleveur': 'Éleveur',
    'Mémorial': 'Mémorial',
    'Calendrier': 'Calendrier',
    'Mode Animale': 'Mode Animale',

    // Other languages → FR
    'Fiesta': 'Fête', // ES
    'Festa': 'Fête', // PT/IT
    'Züchter': 'Éleveur', // DE
    'Criador': 'Éleveur', // ES/PT
    'Allevatore': 'Éleveur', // IT
    'Gedenkbild': 'Mémorial', // DE
    'Kalender': 'Calendrier', // DE
    'Calendario': 'Calendrier', // ES/IT
    'Haustiermode': 'Mode Animale', // DE
    'Moda Mascota': 'Mode Animale', // ES
    'Moda Animal': 'Mode Animale', // PT
    'Moda Animale': 'Mode Animale' // IT
  },

  // 🆕 v16.0 - Nature/Landscape derivatives
  'Nature/Landscape': {
    // EN → FR
    'Travel Blog': 'Blog Voyage',
    'Print/Gallery': 'Impression/Galerie',
    'Real Estate': 'Immobilier',
    'Seasonal': 'Saisonnier',
    'Social Media': 'Réseaux sociaux',

    // FR → FR (passthrough)
    'Blog Voyage': 'Blog Voyage',
    'Impression/Galerie': 'Impression/Galerie',
    'Immobilier': 'Immobilier',
    'Saisonnier': 'Saisonnier',
    'Réseaux sociaux': 'Réseaux sociaux',

    // Other languages → FR
    'Reiseblog': 'Blog Voyage', // DE
    'Blog de Viajes': 'Blog Voyage', // ES
    'Blog de Viagem': 'Blog Voyage', // PT
    'Blog di Viaggio': 'Blog Voyage', // IT
    'Druck/Galerie': 'Impression/Galerie', // DE
    'Impresión/Galería': 'Impression/Galerie', // ES
    'Impressão/Galeria': 'Impression/Galerie', // PT
    'Stampa/Galleria': 'Impression/Galerie', // IT
    'Inmobiliaria': 'Immobilier', // ES
    'Immobilien': 'Immobilier', // DE
    'Imobiliária': 'Immobilier', // PT
    'Immobiliare': 'Immobilier', // IT
    'Saisonal': 'Saisonnier', // DE
    'Estacional': 'Saisonnier', // ES
    'Sazonal': 'Saisonnier', // PT
    'Stagionale': 'Saisonnier' // IT
  },

  // 🆕 v9.0.1 - Architecture derivatives
  'Architecture': {
    // EN → FR
    'Real Estate': 'Immobilier',
    'Portfolio': 'Portfolio',
    'Airbnb': 'Airbnb',
    'Hotels': 'Hôtels',
    'Luxury': 'Luxe',

    // FR → FR (passthrough)
    'Immobilier': 'Immobilier',
    'Hôtels': 'Hôtels',
    'Luxe': 'Luxe',

    // Other languages → FR
    'Inmobiliaria': 'Immobilier', // ES
    'Immobilien': 'Immobilier', // DE
    'Imobiliária': 'Immobilier', // PT
    'Immobiliare': 'Immobilier', // IT
    'Hoteles': 'Hôtels', // ES
    'Hotéis': 'Hôtels', // PT
    'Hotel': 'Hôtels', // IT
    'Luxus': 'Luxe', // DE
    'Lujo': 'Luxe', // ES
    'Luxo': 'Luxe', // PT
    'Lusso': 'Luxe' // IT
  }
};

// ============= HELPER FUNCTIONS =============

/**
 * Normalise une sous-catégorie vers la clé française backend
 */
export function normalizeSubCategory(category: string, subCategory: string): string {
  const mapping = SUBCATEGORY_MAPPINGS[category];
  if (!mapping) {
    console.warn(`[categoryMappings] Category "${category}" not found in SUBCATEGORY_MAPPINGS`);
    return subCategory; // Fallback: return as-is
  }

  const normalized = mapping[subCategory];
  if (!normalized) {
    console.warn(`[categoryMappings] SubCategory "${subCategory}" not found for category "${category}"`);
    return subCategory; // Fallback: return as-is
  }

  return normalized;
}

/**
 * Normalise un dérivé vers la clé française backend
 */
export function normalizeDerivative(category: string, derivative: string): string {
  const mapping = DERIVATIVE_MAPPINGS[category];
  if (!mapping) {
    console.warn(`[categoryMappings] Category "${category}" not found in DERIVATIVE_MAPPINGS`);
    return derivative; // Fallback: return as-is
  }

  const normalized = mapping[derivative];
  if (!normalized) {
    console.warn(`[categoryMappings] Derivative "${derivative}" not found for category "${category}"`);
    return derivative; // Fallback: return as-is
  }

  return normalized;
}

/**
 * Normalise un ensemble complet (catégorie + sous-catégorie + dérivés)
 */
export function normalizeFullContext(
  category: string,
  subCategory: string,
  derivatives: string[]
): {
  category: string;
  subCategory: string;
  derivatives: string[];
} {
  return {
    category, // Category keys are already normalized (from categoryKeysMap)
    subCategory: normalizeSubCategory(category, subCategory),
    derivatives: derivatives.map(d => normalizeDerivative(category, d))
  };
}
