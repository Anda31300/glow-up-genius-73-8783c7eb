import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Sub-categories mapping (same as frontend)
const subCategoriesMap: Record<string, string[]> = {
  'Selfie/Portrait': ['Full Image', 'Face', 'Upper Body', 'Full Body', 'Outfit', 'Make-up', 'Hairstyle'],
  'Couple/Group': ['Full Image', 'Faces Only', 'Upper Body', 'Group Composition'],
  'Fashion/Outfit': ['Full Outfit', 'Upper', 'Lower', 'Flat Lay', 'Accessories', 'Footwear'],
  'Food/Beverage': ['Full Dish', 'Close-up', 'Drink', 'Dessert', 'Ingredients', 'Table Setting'],
  'Products': ['Full Product', 'Close-up', 'Packaging', 'Lifestyle/In-use'],
  'Creative Art': ['Full Scene', 'Detail', 'Medium-specific', 'Texture'],
  'Nature/Landscape': ['Full View', 'Landmark', 'Scenic Detail', 'Golden Hour'],
  'Architecture': ['Exterior', 'Interior Room', 'Detail', 'Staging'],
  'Events': ['Group Shot', 'Couple Highlight', 'Speaker', 'Candids'],
  'Sports/Fitness': ['Action Shot', 'Pose/Form', 'Equipment', 'Progress'],
  'Pets/Animals': ['Pet Portrait', 'Owner+Pet', 'Action', 'Breed Detail'],
  'Ads/Marketing': ['Product Ad', 'Lifestyle', 'Banner', 'Story/Vertical'],
};

const frenchSubCategoriesMap: Record<string, string[]> = {
  'Selfie/Portrait': ['Image complète', 'Visage', 'Buste', 'Corps entier', 'Tenue', 'Maquillage', 'Coiffure'],
  'Couple/Group': ['Image complète', 'Visages uniquement', 'Buste', 'Composition de groupe'],
  'Fashion/Outfit': ['Tenue complète', 'Haut', 'Bas', 'Flat Lay', 'Accessoires', 'Chaussures'],
  'Food/Beverage': ['Plat entier', 'Gros plan', 'Boisson', 'Dessert', 'Ingrédients', 'Mise en place'],
  'Products': ['Produit entier', 'Gros plan', 'Emballage', 'Lifestyle/En usage'],
  'Creative Art': ['Scène complète', 'Détail', 'Spécifique au médium', 'Texture'],
  'Nature/Landscape': ['Vue complète', 'Monument', 'Détail scénique', 'Heure dorée'],
  'Architecture': ['Extérieur', 'Intérieur pièce', 'Détail', 'Mise en scène'],
  'Events': ['Photo de groupe', 'Couple en vedette', 'Orateur', 'Candides'],
  'Sports/Fitness': ['Plan d\'action', 'Pose/Forme', 'Équipement', 'Progrès'],
  'Pets/Animals': ['Portrait d\'animal', 'Propriétaire+Animal', 'Action', 'Détail de race'],
  'Ads/Marketing': ['Pub produit', 'Lifestyle', 'Bannière', 'Story/Vertical'],
};

// FR→EN normalization mapping
const subCategoryFrToEn: Record<string, string> = {
  'Image complète': 'Full Image',
  'Visage': 'Face',
  'Buste': 'Upper Body',
  'Corps entier': 'Full Body',
  'Tenue': 'Outfit',
  'Maquillage': 'Make-up',
  'Coiffure': 'Hairstyle',
  'Visages uniquement': 'Faces Only',
  'Composition de groupe': 'Group Composition',
  'Arrière-plan': 'Background',
  'Tenue complète': 'Full Outfit',
  'Haut': 'Upper',
  'Bas': 'Lower',
  'Accessoires': 'Accessories',
  'Chaussures': 'Footwear',
  'Plat entier': 'Full Dish',
  'Gros plan': 'Close-up',
  'Boisson': 'Drink',
  'Dessert': 'Dessert',
  'Ingrédients': 'Ingredients',
  'Mise en place': 'Table Setting',
  'Produit entier': 'Full Product',
  'Emballage': 'Packaging',
  'Lifestyle/En usage': 'Lifestyle/In-use',
  'Scène complète': 'Full Scene',
  'Détail': 'Detail',
  'Spécifique au médium': 'Medium-specific',
  'Texture': 'Texture',
  'Vue complète': 'Full View',
  'Monument': 'Landmark',
  'Détail scénique': 'Scenic Detail',
  'Heure dorée': 'Golden Hour',
  'Extérieur': 'Exterior',
  'Intérieur pièce': 'Interior Room',
  'Mise en scène': 'Staging',
  'Photo de groupe': 'Group Shot',
  'Couple en vedette': 'Couple Highlight',
  'Orateur': 'Speaker',
  'Candides': 'Candids',
  "Plan d'action": 'Action Shot',
  'Pose/Forme': 'Pose/Form',
  'Équipement': 'Equipment',
  'Progrès': 'Progress',
  "Portrait d'animal": 'Pet Portrait',
  'Propriétaire+Animal': 'Owner+Pet',
  'Action': 'Action',
  'Détail de race': 'Breed Detail',
  'Pub produit': 'Product Ad',
  'Bannière': 'Banner',
  'Story/Vertical': 'Story/Vertical',
};

// Focus examples mapping (EXACT copy from enhance-image for consistency)
const focusExamples: Record<string, string> = {
  // ===== SELFIE/PORTRAIT =====
  'Full Image': `• Équilibrer l'exposition globale : ±30-40%
• Ajuster le contraste pour plus de profondeur : +25-35%
• Améliorer la saturation des couleurs : +20-30%
• Augmenter la netteté générale : +35-45%`,
  
  'Face': `• Éclaircir le visage de 35-45% (sans surexposer)
• Adoucir les ombres sous les yeux de 40%
• Augmenter la netteté du regard de 30%
• Réchauffer la température de couleur de +200K`,
  
  'Upper Body': `• Équilibrer l'éclairage entre le visage et le haut du corps
• Améliorer la posture : redresser légèrement les épaules (+5-10°)
• Renforcer la présence : contraste +25%, saturation +15%
• Affiner les détails vestimentaires : netteté +30%`,
  
  'Full Body': `• Ajuster la posture : redresser légèrement les épaules (+5-10°)
• Améliorer l'équilibre gauche-droite (symétrie corporelle)
• Renforcer la présence : contraste +25%, saturation +15%
• Harmoniser l'éclairage sur toute la silhouette`,
  
  'Outfit': `• Augmenter la netteté des textures vestimentaires : +40%
• Améliorer les couleurs du vêtement : saturation +25%
• Corriger les plis et ajuster le tombé naturel
• Contraste +30% sur les détails du tissu`,
  
  'Make-up': `• Intensifier légèrement le maquillage des yeux : +20-25%
• Améliorer l'uniformité du teint : lissage +15%
• Renforcer la définition des lèvres : contraste +20%
• Ajuster la balance des couleurs pour un rendu naturel`,
  
  'Hairstyle': `• Augmenter la définition des mèches : netteté +35%
• Améliorer le volume et la texture : contraste +25%
• Harmoniser la couleur des cheveux : saturation +20%
• Adoucir les reflets pour un rendu naturel`,
  
  // ===== COUPLE/GROUP =====
  'Group Composition': `• Équilibrer la disposition des personnes (symétrie ou asymétrie intentionnelle)
• Ajuster l'espacement entre les sujets (+/- 10-15%)
• Harmoniser les niveaux de luminosité entre les visages (±15%)
• Renforcer la cohésion visuelle : palette de couleurs unifiée
• Guider le regard : contraste +20% sur les visages principaux`,
  
  'Faces Only': `• Éclaircir tous les visages de manière uniforme : +35-40%
• Harmoniser les teints entre les personnes
• Augmenter la netteté des regards : +30%
• Équilibrer les ombres entre les visages : ±20%`,
  
  'Upper Body Group': `• Équilibrer l'exposition entre tous les bustes : ±20%
• Harmoniser les postures du groupe
• Renforcer la cohésion visuelle : saturation +20%
• Améliorer la netteté des vêtements et visages : +30%`,
  
  'Full Body Group': `• Ajuster les postures pour une composition harmonieuse
• Équilibrer l'éclairage sur tous les corps : ±25%
• Renforcer la présence du groupe : contraste +25%
• Créer une profondeur naturelle : flouter légèrement l'arrière-plan`,
  
  // ===== FASHION =====
  'Full Product': `• Isoler visuellement le produit : flouter légèrement l'arrière-plan (-30%)
• Maximiser la netteté du vêtement : +45%
• Corriger la balance des blancs pour fidélité des couleurs
• Contraste +30% sur les contours et détails`,
  
  'Garment Details': `• Maximiser la netteté des textures et motifs : +50%
• Améliorer la définition des coutures et finitions : +40%
• Renforcer les couleurs du tissu : saturation +30%
• Augmenter le contraste pour révéler les détails : +35%`,
  
  'Complete Look': `• Équilibrer l'attention entre vêtement, accessoires et personne
• Harmoniser l'éclairage sur l'ensemble du look : ±25%
• Renforcer la cohésion stylistique : palette unifiée
• Netteté du vêtement : +40%, accessoires : +35%`,
  
  'Accessories': `• Maximiser la netteté des accessoires : +45%
• Faire ressortir les détails (bijoux, sacs, chaussures) : contraste +35%
• Améliorer l'éclat des matériaux (métal, cuir) : +30%
• Harmoniser avec le reste du look : balance cohérente`,
  
  'Fabrics and Textures': `• Révéler la structure du tissu : netteté +50%
• Améliorer la perception tactile : contraste micro-détails +40%
• Renforcer les couleurs du textile : saturation +25%
• Mettre en valeur le tombé et les plis naturels`,
  
  // ===== PRODUCT =====
  'Full View': `• Centrer le produit : recadrage optimal
• Maximiser la netteté : +45%
• Équilibrer l'exposition pour révéler tous les détails : ±30%
• Arrière-plan neutre : désaturation -30%, flou +20%`,
  
  'Close-up': `• Maximiser la netteté des micro-détails : +50%
• Augmenter le contraste pour la profondeur : +40%
• Corriger la balance des blancs pour fidélité absolue
• Améliorer la texture et les reflets : +35%`,
  
  'Product in Context': `• Équilibrer l'attention entre produit (principal) et contexte
• Netteté du produit : +45%, environnement : +15%
• Harmoniser l'éclairage produit/décor
• Créer une profondeur naturelle : flou progressif sur l'arrière-plan`,
  
  'Product Details': `• Zoomer sur les caractéristiques clés (logo, texture, finition)
• Netteté maximale : +50%
• Contraste pour révéler les détails : +40%
• Éclairage directionnel pour mettre en valeur`,
  
  'Packaging': `• Maximiser la lisibilité du texte et logo : +45%
• Corriger la perspective si nécessaire (packaging droit)
• Améliorer les couleurs de la marque : fidélité +100%
• Netteté des bords et coins : +40%`,
  
  // ===== FOOD =====
  'Full Dish': `• Améliorer l'appétence visuelle : saturation +30%, contraste +25%
• Réchauffer les tons : température +300K
• Augmenter la netteté du plat principal : +40%
• Flouter légèrement l'arrière-plan : -20%`,
  
  'Ingredients': `• Mettre en valeur la fraîcheur : couleurs vives +35%
• Maximiser les détails des textures : netteté +45%
• Améliorer le contraste entre ingrédients : +30%
• Créer de la profondeur : éclairage directionnel`,
  
  'Texture': `• Révéler la structure (croquant, moelleux, juteux) : macro-netteté +50%
• Augmenter le contraste pour la perception tactile : +40%
• Améliorer l'éclairage pour les reflets et reliefs
• Saturation ciblée pour l'appétence : +35%`,
  
  'Presentation': `• Équilibrer la composition du dressage
• Harmoniser l'éclairage entre plat et décor : ±25%
• Renforcer l'esthétique culinaire : contraste +30%
• Guider le regard vers le plat : arrière-plan -20%`,
  
  // ===== CREATIVE =====
  'Overall Concept': `• Renforcer l'idée créative principale : contraste +30%
• Équilibrer tous les éléments visuels : exposition ±25%
• Améliorer la cohérence artistique : palette harmonisée
• Augmenter l'impact visuel : saturation +25%, netteté +35%`,
  
  'Key Elements': `• Faire ressortir les éléments clés : contraste +40%, netteté +45%
• Flouter ou atténuer les éléments secondaires : -25%
• Créer une hiérarchie visuelle claire
• Guider le regard : éclairage directionnel`,
  
  'Mood': `• Renforcer l'ambiance émotionnelle : température de couleur ±500K
• Ajuster le contraste selon le mood (doux → -10%, dramatique → +40%)
• Modifier la saturation (mélancolique → -20%, joyeux → +30%)
• Harmoniser tous les éléments pour l'ambiance cible`,
  
  // ===== NATURE =====
  'Landscape View': `• Augmenter la saturation du ciel et végétation : +30%
• Améliorer le contraste entre plans : premier plan +35%, arrière-plan +20%
• Renforcer la netteté des éléments clés : +40%
• Équilibrer l'exposition entre zones claires et sombres : ±30%`,
  
  'Natural Details': `• Maximiser la netteté des micro-détails naturels : +50%
• Révéler les textures (écorce, feuilles, roches) : contraste +40%
• Améliorer les couleurs naturelles : saturation +25%
• Créer de la profondeur : flou d'arrière-plan +30%`,
  
  'Wildlife': `• Maximiser la netteté de l'animal : +50%
• Éclaircir les yeux et le regard : +40%
• Améliorer les détails du pelage/plumage : contraste +35%
• Flouter l'arrière-plan pour isoler l'animal : +40%`,
  
  'Flora': `• Intensifier les couleurs des fleurs/plantes : saturation +35%
• Maximiser les détails des pétales/feuilles : netteté +45%
• Créer un bokeh naturel : arrière-plan flou +40%
• Améliorer la fraîcheur : température légèrement froide -100K`,
  
  'Water': `• Améliorer la transparence et les reflets : contraste +30%
• Renforcer le bleu/turquoise : saturation ciblée +35%
• Augmenter la netteté des vagues/ondulations : +40%
• Équilibrer l'exposition eau/ciel : ±25%`,
  
  'Sky': `• Intensifier les couleurs du ciel : saturation +35%
• Améliorer le contraste nuages/ciel : +30%
• Renforcer le dramatisme (si coucher de soleil) : +40%
• Équilibrer l'exposition entre ciel et terre : ±30%`,
  
  'Mountains': `• Augmenter la netteté des sommets : +45%
• Améliorer le contraste entre plans de montagnes : +35%
• Renforcer la texture des reliefs : +40%
• Intensifier les couleurs naturelles : saturation +25%`,
  
  // ===== ARCHITECTURE =====
  'Facade': `• Corriger les perspectives (lignes verticales droites)
• Maximiser la netteté des détails architecturaux : +45%
• Améliorer le contraste des textures (pierre, verre, métal) : +35%
• Équilibrer l'exposition entre zones d'ombre et de lumière : ±30%`,
  
  'Interior': `• Équilibrer l'éclairage entre fenêtres et intérieur : ±35%
• Corriger les perspectives (lignes droites)
• Améliorer les détails de décoration : netteté +40%
• Renforcer l'ambiance : température de couleur ajustée`,
  
  // ===== EVENTS =====
  'Key Moment': `• Maximiser la netteté du moment principal : +50%
• Isoler visuellement l'action : arrière-plan flou +30%
• Améliorer l'éclairage des protagonistes : +35%
• Renforcer l'émotion : contraste +30%, saturation +25%`,
  
  'Crowd': `• Équilibrer l'exposition sur l'ensemble de la foule : ±25%
• Améliorer la lisibilité des visages : netteté +35%
• Créer une profondeur : contraste graduel entre plans
• Harmoniser les couleurs pour une cohésion visuelle`,
  
  'Event Details': `• Maximiser la netteté des détails événementiels : +45%
• Améliorer la lisibilité (textes, décorations) : contraste +35%
• Renforcer les couleurs thématiques : saturation +30%
• Créer un focus clair : flou partiel si nécessaire`,
  
  // ===== SPORTS =====
  'Action Shot': `• Renforcer le dynamisme : contraste +35%, netteté +45%
• Améliorer la lisibilité du mouvement (motion blur léger si approprié)
• Ajuster l'exposition pour capturer l'action : ±40%
• Intensifier les couleurs pour l'énergie : +30%`,
  
  'Athlete': `• Maximiser la netteté de l'athlète : +50%
• Améliorer les détails du corps en action : contraste +35%
• Flouter l'arrière-plan pour isoler : +40%
• Renforcer la présence : saturation +25%`,
  
  // ===== PETS =====
  'Full Pet': `• Maximiser la netteté de l'animal : +45%
• Éclaircir et faire ressortir le regard : +40%
• Améliorer les détails du pelage/plumage : contraste +35%
• Flouter l'arrière-plan pour isoler : +35%`,
  
  'Pet Details': `• Zoomer sur les caractéristiques (yeux, truffe, pattes)
• Netteté maximale : +50%
• Révéler les textures (poils, écailles) : contraste +40%
• Créer une intimité : profondeur de champ réduite`,
  
  // ===== ADS =====
  'Main Message': `• Maximiser la lisibilité du message : contraste texte +40%
• Améliorer la hiérarchie visuelle (titre > sous-titre > CTA)
• Renforcer l'impact : couleurs vives +30%
• Guider le regard : éclairage directionnel`,
  
  'Featured Product': `• Isoler visuellement le produit : premier plan net +50%, arrière-plan flou +30%
• Maximiser l'attractivité : éclairage studio, contraste +35%
• Corriger la balance des blancs pour fidélité
• Créer le désir : saturation ciblée +30%`,
  
  'Ad Context': `• Équilibrer produit (focus principal) et contexte lifestyle
• Harmoniser l'éclairage entre tous les éléments
• Créer une ambiance cohérente : palette unifiée
• Renforcer le storytelling visuel : composition équilibrée`,
  
  // ===== COMMUN =====
  'Background': `• Flouter légèrement l'arrière-plan : profondeur de champ +40%
• Assombrir l'arrière-plan de 15-25% (pour faire ressortir les sujets)
• Désaturer l'arrière-plan de 20-30% (couleurs plus neutres)
• Nettoyer les distractions visuelles : réduire le bruit de 30%
• Harmoniser la température de couleur (cohérence avec les sujets)`,
};

const defaultFocusExamples = focusExamples['Face'] || focusExamples['Full Image'];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, category, language = 'en' } = await req.json();
    
    if (!imageBase64 || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: imageBase64, category' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check admin authentication
    const authHeader = req.headers.get('authorization');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);

    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Authentication required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('[diagnose-focus] Admin user authenticated:', user.id, 'Testing category:', category);

    // Get all sub-categories for this category
    const subCategories = language === 'fr' 
      ? frenchSubCategoriesMap[category] || []
      : subCategoriesMap[category] || [];
    
    // Add "Background" to the list
    const backgroundLabel = language === 'fr' ? 'Arrière-plan' : 'Background';
    const allSubCategories = [...subCategories, backgroundLabel];

    console.log('[diagnose-focus] Testing sub-categories:', allSubCategories);

    // First, analyze the original image to get baseline score
    console.log('[diagnose-focus] Analyzing original image...');
    const originalAnalysis = await supabase.functions.invoke('analyze-image', {
      body: {
        imageBase64,
        category,
        subCategory: allSubCategories[0], // Use first sub-category for original
        derivatives: [],
        language,
      },
      headers: {
        authorization: authHeader!,
      }
    });

    if (originalAnalysis.error) {
      console.error('[diagnose-focus] Error analyzing original:', originalAnalysis.error);
      throw new Error('Failed to analyze original image');
    }

    const originalScore = originalAnalysis.data?.score || 0;
    console.log('[diagnose-focus] Original score:', originalScore);

    // Test each sub-category
    const results = [];
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    for (const subCategory of allSubCategories) {
      console.log(`[diagnose-focus] Testing sub-category: ${subCategory}`);
      
      try {
        // ====== CATEGORY-SENSITIVE MAPPING FR→EN (same as enhance-image) ======
        const getCategorySpecificMapping = (cat: string): Record<string, string> => {
          const mappings: Record<string, Record<string, string>> = {
            'Selfie/Portrait': {
              'Image complète': 'Full Image',
              'Visage': 'Face',
              'Haut du corps': 'Upper Body',
              'Buste': 'Upper Body',
              'Corps entier': 'Full Body',
              'Tenue': 'Outfit',
              'Maquillage': 'Make-up',
              'Coiffure': 'Hairstyle',
            },
            'Couple/Group': {
              'Image complète': 'Full Body Group',
              'Visages uniquement': 'Faces Only',
              'Haut du corps': 'Upper Body Group',
              'Buste': 'Upper Body Group',
              'Composition de groupe': 'Group Composition',
              'Arrière-plan': 'Background',
            },
            'Fashion/Outfit': {
              'Tenue complète': 'Complete Look',
              'Haut': 'Complete Look',
              'Bas': 'Complete Look',
              'Flat Lay': 'Complete Look',
              'Accessoires': 'Accessories',
              'Chaussures': 'Accessories',
            },
            'Food/Beverage': {
              'Plat complet': 'Full Dish',
              'Plat entier': 'Full Dish',
              'Gros plan': 'Texture',
              'Boisson': 'Full Dish',
              'Dessert': 'Full Dish',
              'Ingrédients': 'Ingredients',
              'Dressage de table': 'Presentation',
              'Mise en place': 'Presentation',
            },
            'Products': {
              'Produit complet': 'Full View',
              'Produit entier': 'Full View',
              'Gros plan': 'Close-up',
              'Emballage': 'Packaging',
              'Style de vie/Utilisation': 'Product in Context',
              'Lifestyle/En usage': 'Product in Context',
            },
            'Creative Art': {
              'Scène complète': 'Overall Concept',
              'Détail': 'Key Elements',
              'Spécifique au médium': 'Overall Concept',
              'Texture': 'Key Elements',
            },
            'Nature/Landscape': {
              'Vue complète': 'Landscape View',
              'Monument': 'Mountains',
              'Détail pittoresque': 'Natural Details',
              'Détail scénique': 'Natural Details',
              'Heure dorée': 'Sky',
            },
            'Architecture': {
              'Extérieur': 'Facade',
              'Intérieur': 'Interior',
              'Intérieur pièce': 'Interior',
              'Détail': 'Facade',
              'Mise en scène': 'Interior',
              'Staging': 'Interior',
            },
            'Events': {
              'Photo de groupe': 'Crowd',
              'Mise en valeur du couple': 'Key Moment',
              'Couple en vedette': 'Key Moment',
              'Orateur': 'Key Moment',
              'Spontanés': 'Event Details',
              'Candides': 'Event Details',
            },
            'Sports/Fitness': {
              'Action': 'Action Shot',
              "Plan d'action": 'Action Shot',
              'Pose/Forme': 'Athlete',
              'Équipement': 'Action Shot',
              'Progrès': 'Athlete',
            },
            'Pets/Animals': {
              'Portrait d\'animal': 'Full Pet',
              'Propriétaire+Animal': 'Full Pet',
              'Owner+Pet': 'Full Pet',
              'Action': 'Full Pet',
              'Détail de race': 'Pet Details',
              'Breed Detail': 'Pet Details',
            },
            'Ads/Marketing': {
              'Publicité produit': 'Featured Product',
              'Pub produit': 'Featured Product',
              'Style de vie': 'Ad Context',
              'Bannière': 'Main Message',
              'Story/Vertical': 'Main Message',
            },
          };
          
          return mappings[cat] || {};
        };

        const getEffectiveFocusKey = (cat: string, subCat: string): string => {
          const categoryMapping = getCategorySpecificMapping(cat);
          const mapped = categoryMapping[subCat];
          
          // Fallback to generic FR→EN mapping if category-specific not found
          const normalized = mapped || subCategoryFrToEn[subCat] || subCat;
          
          console.log(`[diagnose-focus] Category "${cat}" / SubCategory "${subCat}" → Effective: "${normalized}"`);
          
          return normalized;
        };

        const effectiveFocusKey = getEffectiveFocusKey(category, subCategory);
        const focusSpecific = focusExamples[effectiveFocusKey] 
          || focusExamples['Faces Only'] 
          || focusExamples['Full Image'];
        
        console.log(`[diagnose-focus] FOCUS examples found: ${!!focusExamples[effectiveFocusKey]}`);
        
        // Modification intensity (same logic as enhance-image)
        const modificationIntensity = effectiveFocusKey === 'Background'
          ? {
              light: '±15-25%',
              saturation: '-20 à -30%',
              sharpness: '-10 à -15%',
              contrast: '+10-15%',
            }
          : {
              light: '±30-40%',
              saturation: '+20-30%',
              sharpness: '+35-45%',
              contrast: '+25-35%',
            };

        // Build prompt (EXACT structure as enhance-image)
        const prompt = `Tu es un éditeur d'images professionnel. Ta mission : améliorer cette image ${category} - ${subCategory}.

🚨 RÈGLE ABSOLUE - NON NÉGOCIABLE 🚨
PRÉSERVATION DE L'IDENTITÉ :
• Si c'est une PERSONNE : le visage, les traits, la morphologie DOIVENT rester IDENTIQUES et RECONNAISSABLES
• Si c'est un OBJET : la forme, le type, les caractéristiques DOIVENT rester les MÊMES
• Si c'est un ANIMAL : l'espèce, l'apparence DOIVENT être PRÉSERVÉES
• Le sujet doit être IMMÉDIATEMENT RECONNAISSABLE comme étant exactement la même personne/objet/animal

✅ EXEMPLES CONCRETS DE MODIFICATIONS QUI AUGMENTENT LE SCORE :

FOCUS "${subCategory}" :
${focusSpecific}

🎯 RÈGLE ABSOLUE : Chaque modification doit être VISIBLE et MESURABLE.
L'objectif est d'augmenter le score de AU MOINS +0.5 point (sur 10).
Les modifications doivent être AUDACIEUSES mais rester NATURELLES.

FOCUS PRINCIPAL: ${subCategory}
→ Toutes les modifications doivent cibler EXCLUSIVEMENT ce focus. N'altère pas les zones hors focus.

🎯 MODIFICATIONS OBLIGATOIRES (applique au moins 3 de ces actions) :
• LUMIÈRE : Ajuster l'exposition globale de ${modificationIntensity.light}
• COULEURS : Saturation ${modificationIntensity.saturation} OU balance des blancs ±300K
• NETTETÉ : Affiner les détails de ${modificationIntensity.sharpness} (focus uniquement)
• CONTRASTE : Augmenter de ${modificationIntensity.contrast} pour plus de profondeur
• COMPOSITION : Recadrer ou ajuster l'angle de 5-15° si nécessaire
• EXPRESSION/POSTURE : Améliorer légèrement (si pertinent pour le focus)

❌ MODIFICATIONS STRICTEMENT INTERDITES :
• Changer le VISAGE, les TRAITS DU VISAGE, la FORME DU CORPS
• Remplacer le sujet par une autre personne/objet
• Modifier l'IDENTITÉ ou l'APPARENCE FONDAMENTALE
• Créer un visage ou un corps différent

✅ EXEMPLES CORRECTS :
• "Rendre plus dynamique" → Ajuste légèrement la posture (SANS changer le visage ou le corps)
• "Améliorer luminosité" → Augmentation de 20-30%
• "Sourire plus accrocheur" → Expression plus chaleureuse (SANS changer les traits du visage)
• "Meilleure composition" → Recadrage léger, ajustement de l'équilibre

🎨 PRINCIPE CLÉ :
Applique des modifications AUDACIEUSES et VISIBLES. L'image modifiée doit être NETTEMENT différente de l'originale tout en préservant l'identité du sujet.`;
        
        console.log(`[diagnose-focus] Using modificationIntensity:`, JSON.stringify(modificationIntensity));


        const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'google/gemini-2.5-flash-image-preview',
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: prompt },
                  { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                ]
              }
            ],
            modalities: ['image', 'text']
          }),
        });

        if (!aiResponse.ok) {
          console.error(`[diagnose-focus] AI error for ${subCategory}:`, aiResponse.status);
          results.push({
            subCategory,
            variantScore: null,
            delta: null,
            status: '❌ Generation failed',
            error: `AI generation failed with status ${aiResponse.status}`
          });
          continue;
        }

        const aiData = await aiResponse.json();
        const variantImageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!variantImageUrl) {
          console.error(`[diagnose-focus] No image generated for ${subCategory}`);
          results.push({
            subCategory,
            variantScore: null,
            delta: null,
            status: '❌ No image generated',
            error: 'AI did not return an image'
          });
          continue;
        }

        // Extract base64 from data URL
        const variantBase64 = variantImageUrl.split(',')[1];

        // Analyze the variant with temperature=0 for consistent scoring
        console.log(`[diagnose-focus] Analyzing variant for ${subCategory}...`);
        const variantAnalysis = await supabase.functions.invoke('analyze-image', {
          body: {
            imageBase64: variantBase64,
            category,
            subCategory,
            derivatives: [],
            language,
          },
          headers: {
            authorization: authHeader!,
          }
        });

        if (variantAnalysis.error) {
          console.error(`[diagnose-focus] Error analyzing variant for ${subCategory}:`, variantAnalysis.error);
          results.push({
            subCategory,
            variantScore: null,
            delta: null,
            status: '❌ Analysis failed',
            error: 'Failed to analyze variant'
          });
          continue;
        }

        const variantScore = variantAnalysis.data?.score || 0;
        const delta = variantScore - originalScore;
        
        let status;
        if (delta > 0.1) {
          status = '✅ Improved';
        } else if (delta >= -0.1) {
          status = '⚠️ Stagnation';
        } else {
          status = '❌ Regression';
        }

        console.log(`[diagnose-focus] ${subCategory}: original=${originalScore}, variant=${variantScore}, delta=${delta.toFixed(2)}`);

        results.push({
          subCategory,
          originalScore,
          variantScore,
          delta: parseFloat(delta.toFixed(2)),
          status
        });

      } catch (error) {
        console.error(`[diagnose-focus] Exception for ${subCategory}:`, error);
        results.push({
          subCategory,
          variantScore: null,
          delta: null,
          status: '❌ Error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Calculate summary statistics
    const successful = results.filter(r => r.status !== '❌ Error' && r.status !== '❌ Generation failed' && r.status !== '❌ No image generated' && r.status !== '❌ Analysis failed');
    const improved = successful.filter(r => r.status === '✅ Improved').length;
    const regression = successful.filter(r => r.status === '❌ Regression').length;
    const stagnation = successful.filter(r => r.status === '⚠️ Stagnation').length;
    const problematic = results.filter(r => r.status === '❌ Regression').map(r => r.subCategory);

    console.log('[diagnose-focus] Diagnostic complete. Results:', {
      total: results.length,
      successful: successful.length,
      improved,
      regression,
      stagnation,
      problematic
    });

    return new Response(
      JSON.stringify({
        categoryTested: category,
        language,
        originalScore,
        results,
        summary: {
          total: results.length,
          successful: successful.length,
          improved,
          regression,
          stagnation,
          problematic
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('[diagnose-focus] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
