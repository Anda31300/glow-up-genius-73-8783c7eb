/**
 * DERIVATIVE-AWARE CONSTRAINTS
 * 
 * Détecte les derivatives nécessitant des contraintes de cadrage spécifiques
 * et fournit les règles de composition, ajustements de scoring, etc.
 */

export interface FramingConstraint {
  type: 'full-image' | 'face-only' | 'upper-body' | 'full-body' | 'none';
  mandatoryForAllStrategies: boolean;
  compositionRules: string;
  preservationAdjustment: number; // Ajustement du poids de préservation
  scoringBonus: number; // Bonus si respect du cadrage
}

/**
 * Détermine la contrainte de cadrage pour un derivative donné
 */
export function getFramingConstraint(derivative: string): FramingConstraint {
  const framingDerivatives: Record<string, FramingConstraint> = {
    // ========== FULL IMAGE ==========
    'Full Image': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'MAINTAIN full scene composition, no zoom or crop, preserve all elements in frame',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Image entière': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CONSERVER la composition complète de la scène, pas de zoom ou recadrage, préserver tous les éléments du cadre',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    
    // ========== FACE ONLY ==========
    'Face': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS on face only, tight portrait crop from chin to forehead, fill frame with face',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Visage': { // FR
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS sur le visage uniquement, cadrage portrait serré du menton au front, remplir le cadre avec le visage',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Rostro': { // ES
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'ENFOQUE solo en el rostro, recorte de retrato ajustado de la barbilla a la frente, llenar el marco con el rostro',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Gesicht': { // DE
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOKUS nur auf Gesicht, enger Porträtausschnitt vom Kinn bis zur Stirn, Rahmen mit Gesicht füllen',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Rosto': { // PT
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCO apenas no rosto, recorte de retrato apertado do queixo até a testa, preencher o quadro com o rosto',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Viso': { // IT
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS solo sul viso, ritaglio ritratto stretto dal mento alla fronte, riempire il fotogramma con il viso',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    
    // ========== UPPER BODY ==========
    'Upper Body': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'FRAME from waist up, portrait composition showing head, shoulders, and torso',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Haut du corps': { // FR
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'CADRER de la taille vers le haut, composition portrait montrant tête, épaules et torse',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Parte superior del cuerpo': { // ES
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'ENCUADRAR desde la cintura hacia arriba, composición de retrato mostrando cabeza, hombros y torso',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Oberkörper': { // DE
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'RAHMEN von der Taille aufwärts, Porträtkomposition mit Kopf, Schultern und Oberkörper',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Parte superior do corpo': { // PT
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'ENQUADRAR da cintura para cima, composição de retrato mostrando cabeça, ombros e torso',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Parte superiore del corpo': { // IT
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'INQUADRARE dalla vita in su, composizione ritratto che mostra testa, spalle e torso',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    
    // ========== FULL BODY ==========
    'Full Body': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW ENTIRE BODY from head to feet, full-length shot, zoom out if needed to include complete figure',
      preservationAdjustment: -0.03, // Réduction car plus de changements nécessaires
      scoringBonus: 0.3 // Bonus plus élevé car plus difficile
    },
    'Corps entier': { // FR
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER LE CORPS ENTIER de la tête aux pieds, plan pied, zoomer en arrière si nécessaire pour inclure la silhouette complète',
      preservationAdjustment: -0.03,
      scoringBonus: 0.3
    },
    'Cuerpo completo': { // ES
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'MOSTRAR EL CUERPO COMPLETO de la cabeza a los pies, toma de cuerpo entero, alejar si es necesario para incluir la figura completa',
      preservationAdjustment: -0.03,
      scoringBonus: 0.3
    },
    'Ganzer Körper': { // DE
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'ZEIGEN SIE DEN GANZEN KÖRPER von Kopf bis Fuß, Ganzkörperaufnahme, bei Bedarf herauszoomen, um die vollständige Figur einzuschließen',
      preservationAdjustment: -0.03,
      scoringBonus: 0.3
    },
    'Corpo inteiro': { // PT
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'MOSTRAR O CORPO INTEIRO da cabeça aos pés, plano geral, afastar se necessário para incluir a figura completa',
      preservationAdjustment: -0.03,
      scoringBonus: 0.3
    },
    'Corpo intero': { // IT
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'MOSTRARE IL CORPO INTERO dalla testa ai piedi, ripresa a figura intera, allontanare se necessario per includere la figura completa',
      preservationAdjustment: -0.03,
      scoringBonus: 0.3
    },

    // ========== PHOTO COMPLÈTE ==========
    'Photo Complète': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CONSERVER la composition complète de la scène, aucun recadrage, préserver tous les éléments du cadre original',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Image complète': { // FR variant
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CONSERVER la composition complète de la scène, aucun recadrage, préserver tous les éléments du cadre original',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },

    // ========== OUTFIT / FASHION ==========
    'Tenue': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on outfit and clothing, ensure clothing is clearly visible and well-framed',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Outfit': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on outfit and clothing, ensure clothing is clearly visible and well-framed',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Tenue complète': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER la tenue complète de haut en bas, cadrage permettant de voir tous les vêtements',
      preservationAdjustment: 0.0,
      scoringBonus: 0.2
    },
    'Full Outfit': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete outfit from top to bottom, frame to see all clothing elements',
      preservationAdjustment: 0.0,
      scoringBonus: 0.2
    },
    'Complete Look': {
      type: 'full-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete look from top to bottom, frame to see all styling elements',
      preservationAdjustment: 0.0,
      scoringBonus: 0.2
    },
    'Haut': { // Fashion Upper
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'CADRER du haut du vêtement, focus sur le haut (chemise, veste, etc.), inclure torse et épaules',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },
    'Upper': { // Fashion Upper
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'FRAME upper clothing, focus on top garments (shirt, jacket, etc.), include torso and shoulders',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },
    'Bas': { // Fashion Lower
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRER le bas (pantalon, jupe, chaussures), focus sur vêtements du bas du corps',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },
    'Lower': { // Fashion Lower
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FRAME lower clothing (pants, skirt, shoes), focus on bottom garments',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },

    // ========== MAKEUP / HAIR ==========
    'Maquillage': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS SERRÉ sur le visage pour montrer le maquillage en détail, cadrage portrait rapproché',
      preservationAdjustment: 0.08,
      scoringBonus: 0.25
    },
    'Make-up': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'TIGHT FOCUS on face to show makeup details, close portrait framing',
      preservationAdjustment: 0.08,
      scoringBonus: 0.25
    },
    'Coiffure': {
      type: 'face-only',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRER pour montrer la coiffure complètement, du haut de la tête jusqu\'aux épaules',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Hairstyle': {
      type: 'face-only',
      mandatoryForAllStrategies: false,
      compositionRules: 'FRAME to show hairstyle completely, from top of head to shoulders',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },

    // ========== GROUP / COUPLE ==========
    'Visages uniquement': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS sur les visages uniquement, cadrage serré sur les visages du groupe/couple',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Faces Only': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS on faces only, tight framing on group/couple faces',
      preservationAdjustment: 0.08,
      scoringBonus: 0.2
    },
    'Composition de groupe': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMISER la composition du groupe, équilibrer le cadrage pour tous les sujets',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Group Composition': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMIZE group composition, balance framing for all subjects',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },

    // ========== FOOD ==========
    'Plat complet': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER le plat complet, cadrage permettant de voir l\'ensemble du plat et sa présentation',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Full Dish': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete dish, framing to see entire dish and presentation',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Food Styling': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete food styling, frame to see entire presentation and arrangement',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Gros plan': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRAGE SERRÉ sur les détails, focus rapproché sur textures et détails appétissants',
      preservationAdjustment: 0.0,
      scoringBonus: 0.15
    },
    'Close-up': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'TIGHT FRAMING on details, close focus on appetizing textures and details',
      preservationAdjustment: 0.0,
      scoringBonus: 0.15
    },

    // ========== PRODUCTS ==========
    'Produit complet': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER le produit complet, cadrage pour voir l\'intégralité du produit clairement',
      preservationAdjustment: 0.08,
      scoringBonus: 0.25
    },
    'Full Product': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete product, frame to see entire product clearly',
      preservationAdjustment: 0.08,
      scoringBonus: 0.25
    },
    'Emballage': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS sur l\'emballage du produit, cadrage pour montrer le packaging clairement',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Packaging': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS on product packaging, frame to show packaging clearly',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },

    // ========== PETS ==========
    'Portrait d\'animal': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS sur l\'animal comme sujet principal, cadrage portrait de l\'animal',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Pet Portrait': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on pet as main subject, portrait framing of the animal',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Full Pet': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'SHOW complete pet, full animal framing',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Propriétaire+Animal': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRER pour montrer propriétaire ET animal ensemble, composition équilibrée des deux sujets',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Owner+Pet': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FRAME to show owner AND pet together, balanced composition of both subjects',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Action': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRAGE dynamique permettant de capturer le mouvement, laisser espace pour l\'action',
      preservationAdjustment: 0.0,
      scoringBonus: 0.1
    },
    'Détail de race': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS sur les caractéristiques distinctives de la race, cadrage pour montrer détails morphologiques',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },
    'Breed Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on distinctive breed characteristics, frame to show morphological details',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },

    // ========== FASHION ADDITIONAL ==========
    'Flat Lay': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CADRAGE À PLAT vue du dessus, composition flat-lay organisée, tous les éléments visibles',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Accessoires': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS sur les accessoires (bijoux, sac, etc.), cadrage pour mettre en valeur les détails',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Accessories': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on accessories (jewelry, bag, etc.), frame to highlight details',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Chaussures': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRER les chaussures clairement, montrer la forme et les détails du design',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Footwear': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FRAME footwear clearly, show shape and design details',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Amélioration de style': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMISER la présentation globale du style, composition fashion professionnelle',
      preservationAdjustment: 0.02,
      scoringBonus: 0.1
    },
    'Style Enhancement': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMIZE overall style presentation, professional fashion composition',
      preservationAdjustment: 0.02,
      scoringBonus: 0.1
    },

    // ========== FOOD ADDITIONAL ==========
    'Boisson': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRER la boisson complète, montrer verre/tasse et contenu, composition appétissante',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Drink': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FRAME complete drink, show glass/cup and content, appetizing composition',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Dessert': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'MONTRER le dessert entier, cadrage gourmand mettant en valeur texture et présentation',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Ingrédients': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CADRER les ingrédients clairement, composition organisée montrant tous les éléments',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Ingredients': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FRAME ingredients clearly, organized composition showing all elements',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Dressage de table': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'MONTRER le dressage de table complet, composition d\'ensemble de la table dressée',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Table Setting': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'SHOW complete table setting, overall composition of set table',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },

    // ========== PRODUCTS ADDITIONAL ==========
    'Style de vie/Utilisation': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'MONTRER le produit en contexte d\'utilisation, composition lifestyle naturelle',
      preservationAdjustment: 0.02,
      scoringBonus: 0.15
    },
    'Lifestyle/In-use': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'SHOW product in use context, natural lifestyle composition',
      preservationAdjustment: 0.02,
      scoringBonus: 0.15
    }
  };

  return framingDerivatives[derivative] || {
    type: 'none',
    mandatoryForAllStrategies: false,
    compositionRules: '',
    preservationAdjustment: 0,
    scoringBonus: 0
  };
}
