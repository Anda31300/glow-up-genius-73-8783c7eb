/**
 * DERIVATIVE-AWARE CONSTRAINTS - PHASE 2: DYNAMIC FRAMING
 *
 * Détecte les derivatives nécessitant des contraintes de cadrage spécifiques
 * et fournit les règles de composition adaptées selon renderMode + intensityMode
 */

export interface FramingConstraint {
  type: 'full-image' | 'face-only' | 'upper-body' | 'full-body' | 'none';
  mandatoryForAllStrategies: boolean;
  preservationAdjustment: number; // Ajustement du poids de préservation
  scoringBonus: number; // Bonus si respect du cadrage

  // 🎯 PHASE 2: Dynamic instructions based on mode
  // Legacy support: compositionRules as fallback
  compositionRules?: string; // Optional fallback for simple constraints

  // New dynamic structure
  faithful?: {
    subtle?: string;
    balanced?: string;
    intense?: string;
  };
  creative?: {
    subtle?: string;
    balanced?: string;
    intense?: string;
  };
}

/**
 * Get dynamic composition rules based on render mode and intensity
 */
export function getCompositionRules(
  constraint: FramingConstraint,
  renderMode: 'faithful' | 'creative',
  intensityMode: 'subtle' | 'balanced' | 'intense'
): string {
  // If dynamic structure exists, use it
  if (constraint[renderMode] && constraint[renderMode][intensityMode]) {
    return constraint[renderMode][intensityMode];
  }

  // Fallback to compositionRules if exists
  if (constraint.compositionRules) {
    return constraint.compositionRules;
  }

  // Default fallback
  return '';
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
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRESERVE full scene composition exactly. No zoom, no crop. Preserve all elements in frame. Keep original pose and angle strictly.",
        balanced: "MAINTAIN full scene composition. Minor adjustments allowed for better balance. Preserve original pose and framing.",
        intense: "MAINTAIN full scene composition with professional adjustments. Preserve framing but allow clothing/hair/makeup improvements. Keep original pose."
      },
      creative: {
        subtle: "Maintain full scene composition. Subtle enhancements only. Preserve original pose and angle. Allow minor refinements.",
        balanced: "Full scene composition with moderate creative freedom. Allow subtle pose adjustments and angle refinements. Professional polish.",
        intense: "Full scene composition with FULL CREATIVE FREEDOM. DRAMATIC pose changes AUTHORIZED. Significant angle changes ALLOWED. Transform clothing, hairstyle, add staging as per LAW 3. Reimagine the scene dynamically while keeping subject in full frame."
      }
    },
    'Image entière': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRÉSERVER composition complète exactement. Pas de zoom, pas de recadrage. Garder pose et angle originaux strictement.",
        balanced: "MAINTENIR composition complète. Ajustements mineurs pour équilibre. Préserver pose et cadrage originaux.",
        intense: "MAINTENIR composition complète avec ajustements professionnels. Préserver cadrage mais permettre améliorations vêtements/cheveux/maquillage. Garder pose originale."
      },
      creative: {
        subtle: "Maintenir composition complète. Améliorations subtiles uniquement. Préserver pose et angle originaux.",
        balanced: "Composition complète avec liberté créative modérée. Permettre ajustements subtils de pose et angle. Finition professionnelle.",
        intense: "Composition complète avec LIBERTÉ CRÉATIVE TOTALE. Changements de pose DRAMATIQUES AUTORISÉS. Changements d'angle significatifs PERMIS. Transformer vêtements, coiffure, ajouter staging selon LAW 3. Réimaginer la scène dynamiquement."
      }
    },
    
    // ========== FACE ONLY ==========
    'Face': {
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRESERVE current facial framing. Minimal adjustments to center face if slightly off. RESPECT original crop and avoid changing facial boundaries.",
        balanced: "Adjust to TIGHT PORTRAIT CROP from chin to forehead. Fill frame with face professionally. Natural adjustments to optimize facial framing while preserving identity.",
        intense: "CREATE PERFECT TIGHT FACIAL CLOSE-UP. Strong crop adjustments to showcase face from chin to top of head. Professional portrait framing with optimal facial prominence. Preserve ALL facial features authentically."
      },
      creative: {
        subtle: "Gently optimize facial framing. Subtle adjustments to create flattering close-up while maintaining natural look.",
        balanced: "CREATIVELY FRAME stunning facial portrait. Professional tight crop with flattering angles. Magazine-quality facial close-up with perfect lighting and composition.",
        intense: "BOLDLY CREATE magazine-cover facial portrait. PERFECT tight crop showcasing face dramatically. Professional editorial-quality close-up with stunning lighting, perfect skin presentation (natural texture preserved), and captivating composition. This is your moment to shine."
      }
    },
    'Visage': { // FR
      type: 'face-only',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRÉSERVER le cadrage facial actuel. Ajustements minimaux pour centrer le visage si légèrement décalé. RESPECTER le recadrage original.",
        balanced: "Ajuster pour CADRAGE PORTRAIT SERRÉ du menton au front. Remplir le cadre avec le visage professionnellement. Ajustements naturels pour optimiser le cadrage facial.",
        intense: "CRÉER GROS PLAN FACIAL PARFAIT. Recadrage fort pour mettre en valeur le visage du menton au sommet de la tête. Cadrage portrait professionnel avec prédominance faciale optimale. Préserver TOUTES les caractéristiques faciales authentiquement."
      },
      creative: {
        subtle: "Optimiser doucement le cadrage facial. Ajustements subtils pour créer gros plan flatteur tout en maintenant look naturel.",
        balanced: "CADRER CRÉATIVEMENT portrait facial époustouflant. Recadrage serré professionnel avec angles flatteurs. Gros plan facial qualité magazine avec éclairage et composition parfaits.",
        intense: "CRÉER AUDACIEUSEMENT portrait facial couverture magazine. Recadrage serré PARFAIT mettant le visage en valeur dramatiquement. Gros plan qualité éditoriale professionnelle avec éclairage époustouflant, présentation peau parfaite (texture naturelle préservée), et composition captivante."
      }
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
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRESERVE current upper body framing. Minimal adjustments to ensure head, shoulders, and torso visible if slightly cropped. RESPECT original boundaries.",
        balanced: "Adjust framing to show FROM WAIST UP clearly. Portrait composition displaying head, shoulders, and full torso naturally. Optimize upper body presentation while preserving authenticity.",
        intense: "STRONGLY FRAME upper body from waist upward. Ensure complete upper body visibility with professional portrait composition. Bold framing adjustments to showcase head, shoulders, torso optimally while maintaining subject identity."
      },
      creative: {
        subtle: "Gently optimize upper body composition. Subtle creative framing from waist up with natural, flattering presentation.",
        balanced: "CREATIVELY FRAME professional upper body portrait. From waist up with dynamic composition, confident pose, and magazine-quality presentation. Natural yet elevated.",
        intense: "BOLDLY CREATE stunning upper body portrait. Professional framing from waist up with DYNAMIC pose, perfect composition, and editorial-quality presentation. If lower torso missing, IMAGINE natural continuation professionally. Confident, powerful upper body shot with impactful presence."
      }
    },
    'Haut du corps': { // FR
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.05,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRÉSERVER le cadrage haut du corps actuel. Ajustements minimaux pour assurer tête, épaules et torse visibles si légèrement recadrés. RESPECTER les limites originales.",
        balanced: "Ajuster le cadrage pour montrer DE LA TAILLE VERS LE HAUT clairement. Composition portrait affichant tête, épaules et torse complet naturellement. Optimiser présentation haut du corps.",
        intense: "CADRER FORTEMENT haut du corps de la taille vers le haut. Assurer visibilité complète haut du corps avec composition portrait professionnelle. Ajustements de cadrage audacieux pour mettre en valeur tête, épaules, torse de manière optimale."
      },
      creative: {
        subtle: "Optimiser doucement composition haut du corps. Cadrage créatif subtil de la taille vers le haut avec présentation naturelle et flatteuse.",
        balanced: "CADRER CRÉATIVEMENT portrait haut du corps professionnel. De la taille vers le haut avec composition dynamique, pose confiante, et présentation qualité magazine. Naturel mais élevé.",
        intense: "CRÉER AUDACIEUSEMENT portrait haut du corps époustouflant. Cadrage professionnel de la taille vers le haut avec pose DYNAMIQUE, composition parfaite, et présentation qualité éditoriale. Si bas du torse manquant, IMAGINER continuation naturelle professionnellement. Plan haut du corps confiant et puissant avec présence percutante."
      }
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
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      faithful: {
        subtle: "PRESERVE existing body framing as much as possible. Make MINIMAL adjustments to show slightly more of subject if cropped. RESPECT original composition and avoid major changes. Work with what exists.",
        balanced: "Adjust framing to show MORE of the body naturally. If head-to-waist visible, gently extend to show more of legs. WORK WITH existing elements, make natural adjustments to reveal more body within reason.",
        intense: "EXTEND frame SIGNIFICANTLY to reveal full body from head to feet. If parts are cropped, ADJUST composition strongly to show complete figure. Bold adjustments allowed BUT PRESERVE subject identity, pose authenticity, and anatomical correctness."
      },
      creative: {
        subtle: "Gently expand composition to reveal more body. If only upper body visible, CREATIVELY frame to naturally suggest full body presence with subtle artistic adjustments.",
        balanced: "CREATIVELY FRAME full-body shot. If lower body missing, IMAGINE natural continuation with realistic proportions. Generate missing body parts naturally and professionally. Confident, natural pose.",
        intense: "BOLDLY GENERATE complete professional full-body shot. IMAGINE and CREATE missing body parts with PERFECT anatomy and proportions. Dynamic magazine-quality pose (confident, relaxed, or action-oriented based on context). This is CREATIVE INTENSE: you have FULL PERMISSION to professionally imagine what's missing. Result MUST look like a natural professional full-body photoshoot, NOT artificially added."
      }
    },
    'Corps entier': { // FR
      type: 'full-body',
      mandatoryForAllStrategies: true,
      preservationAdjustment: -0.03,
      scoringBonus: 0.3,
      faithful: {
        subtle: "PRÉSERVER le cadrage corporel existant autant que possible. Ajustements MINIMAUX pour montrer légèrement plus du sujet si recadré. RESPECTER la composition originale et éviter les changements majeurs.",
        balanced: "Ajuster le cadrage pour montrer PLUS du corps naturellement. Si tête-à-taille visible, étendre doucement pour montrer plus des jambes. TRAVAILLER AVEC les éléments existants, ajustements naturels.",
        intense: "ÉTENDRE le cadre SIGNIFICATIVEMENT pour révéler le corps entier de la tête aux pieds. Si parties recadrées, AJUSTER fortement la composition pour montrer la silhouette complète. Ajustements audacieux autorisés MAIS PRÉSERVER l'identité du sujet et l'authenticité anatomique."
      },
      creative: {
        subtle: "Élargir doucement la composition pour révéler plus du corps. Si seulement haut du corps visible, CADRER CRÉATIVEMENT pour suggérer naturellement présence corps entier avec ajustements artistiques subtils.",
        balanced: "CADRER CRÉATIVEMENT plan pied complet. Si bas du corps manquant, IMAGINER continuation naturelle avec proportions réalistes. Générer parties corps manquantes naturellement et professionnellement. Pose confiante et naturelle.",
        intense: "GÉNÉRER AUDACIEUSEMENT plan pied professionnel complet. IMAGINER et CRÉER parties corps manquantes avec anatomie et proportions PARFAITES. Pose dynamique qualité magazine (confiante, détendue, ou action selon contexte). C'est CRÉATIF INTENSE : vous avez PLEINE PERMISSION d'imaginer professionnellement ce qui manque. Résultat DOIT ressembler à séance photo corps entier professionnelle naturelle, PAS ajout artificiel."
      }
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
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRÉSERVER composition complète exactement. Aucun recadrage. Garder pose et angle originaux.",
        balanced: "MAINTENIR composition complète. Préserver pose et cadrage originaux avec ajustements mineurs.",
        intense: "MAINTENIR composition avec ajustements professionnels. Préserver cadrage, permettre améliorations visuelles. Garder pose."
      },
      creative: {
        subtle: "Maintenir composition complète. Améliorations subtiles. Préserver pose et angle originaux.",
        balanced: "Composition complète avec liberté modérée. Ajustements subtils de pose permis. Finition professionnelle.",
        intense: "Composition complète avec LIBERTÉ CRÉATIVE TOTALE. Changements de pose DRAMATIQUES AUTORISÉS. Transformer selon LAW 3."
      }
    },
    'Image complète': { // FR variant
      type: 'full-image',
      mandatoryForAllStrategies: true,
      preservationAdjustment: 0.08,
      scoringBonus: 0.2,
      faithful: {
        subtle: "PRÉSERVER composition complète exactement. Aucun recadrage. Garder pose et angle originaux.",
        balanced: "MAINTENIR composition complète. Préserver pose et cadrage originaux avec ajustements mineurs.",
        intense: "MAINTENIR composition avec ajustements professionnels. Préserver cadrage, permettre améliorations visuelles. Garder pose."
      },
      creative: {
        subtle: "Maintenir composition complète. Améliorations subtiles. Préserver pose et angle originaux.",
        balanced: "Composition complète avec liberté modérée. Ajustements subtils de pose permis. Finition professionnelle.",
        intense: "Composition complète avec LIBERTÉ CRÉATIVE TOTALE. Changements de pose DRAMATIQUES AUTORISÉS. Transformer selon LAW 3."
      }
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
    },

    // ========== NATURE / LANDSCAPE ==========
    'Full View': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete landscape scene, wide panoramic view, include all scenic elements and natural environment',
      preservationAdjustment: -0.04,
      scoringBonus: 0.2
    },
    'Vue complète': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER la scène paysagère complète, vue panoramique large, inclure tous les éléments scéniques et l\'environnement naturel',
      preservationAdjustment: -0.04,
      scoringBonus: 0.2
    },
    'Landmark': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS on landmark as main subject, ensure monument/landmark is prominent and well-framed in composition',
      preservationAdjustment: 0.04,
      scoringBonus: 0.25
    },
    'Monument': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'FOCUS sur le monument comme sujet principal, assurer que le monument/site est mis en valeur et bien cadré dans la composition',
      preservationAdjustment: 0.04,
      scoringBonus: 0.25
    },
    'Scenic Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CLOSE FOCUS on scenic detail (flower, rock formation, water detail, natural texture), macro/detail framing',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Détail pittoresque': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS RAPPROCHÉ sur détail pittoresque (fleur, formation rocheuse, détail eau, texture naturelle), cadrage macro/détail',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Golden Hour': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMIZE for golden hour lighting, frame to maximize warm light impact and atmospheric quality',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },
    'Heure dorée': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMISER pour la lumière dorée, cadrer pour maximiser l\'impact de la lumière chaude et la qualité atmosphérique',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },

    // ========== ARCHITECTURE ==========
    'Exterior': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW complete building exterior, architectural lines and structure clearly visible, full facade framing',
      preservationAdjustment: 0.05,
      scoringBonus: 0.25
    },
    'Extérieur': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER l\'extérieur complet du bâtiment, lignes architecturales et structure clairement visibles, cadrage façade complète',
      preservationAdjustment: 0.05,
      scoringBonus: 0.25
    },
    'Interior Room': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'FRAME complete interior space, show room layout and design elements, capture spatial sense',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },
    'Intérieur': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CADRER l\'espace intérieur complet, montrer l\'agencement de la pièce et les éléments de design, capturer le sens spatial',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },
    'Architectural Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on architectural detail (ornament, texture, design element, material), tight detail framing',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Détail architectural': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS sur détail architectural (ornement, texture, élément de design, matériau), cadrage serré sur détail',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Staging': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMIZE staging and presentation, professional real estate/interior design framing, show space at its best',
      preservationAdjustment: -0.02,
      scoringBonus: 0.15
    },
    'Mise en scène': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMISER la mise en scène et présentation, cadrage professionnel immobilier/design intérieur, montrer l\'espace sous son meilleur jour',
      preservationAdjustment: -0.02,
      scoringBonus: 0.15
    },

    // ========== EVENTS ==========
    'Group Shot': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'FRAME complete group, all people visible and well-positioned, balanced group composition',
      preservationAdjustment: 0.06,
      scoringBonus: 0.2
    },
    'Photo de groupe': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CADRER le groupe complet, toutes les personnes visibles et bien positionnées, composition de groupe équilibrée',
      preservationAdjustment: 0.06,
      scoringBonus: 0.2
    },
    'Couple Highlight': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'HIGHLIGHT couple as focal point, romantic/celebratory composition, both subjects prominently featured',
      preservationAdjustment: 0.07,
      scoringBonus: 0.25
    },
    'Mise en valeur du couple': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'METTRE EN VALEUR le couple comme point focal, composition romantique/festive, les deux sujets en vedette',
      preservationAdjustment: 0.07,
      scoringBonus: 0.25
    },
    'Speaker': {
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'FRAME speaker from waist up or closer, ensure face and gestures visible, professional presentation framing',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Orateur': { // FR
      type: 'upper-body',
      mandatoryForAllStrategies: true,
      compositionRules: 'CADRER l\'orateur de la taille vers le haut ou plus près, assurer visage et gestes visibles, cadrage présentation professionnelle',
      preservationAdjustment: 0.05,
      scoringBonus: 0.2
    },
    'Candids': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CAPTURE natural candid moment, preserve spontaneous composition, authentic event framing',
      preservationAdjustment: 0.04,
      scoringBonus: 0.15
    },
    'Spontanés': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'CAPTURER moment spontané naturel, préserver composition spontanée, cadrage événementiel authentique',
      preservationAdjustment: 0.04,
      scoringBonus: 0.15
    },

    // ========== SPORTS / FITNESS ==========
    'Action Shot': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CAPTURE dynamic action, frame to show movement and energy, include relevant equipment/context',
      preservationAdjustment: 0.02,
      scoringBonus: 0.25
    },
    'Photo d\'action': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'CAPTURER l\'action dynamique, cadrer pour montrer mouvement et énergie, inclure équipement/contexte pertinent',
      preservationAdjustment: 0.02,
      scoringBonus: 0.25
    },
    'Pose/Form': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOW athletic pose/form clearly, frame to display technique and body positioning, instructional clarity',
      preservationAdjustment: 0.04,
      scoringBonus: 0.2
    },
    'Pose/Forme': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'MONTRER clairement la pose/forme athlétique, cadrer pour afficher technique et positionnement du corps, clarté instructive',
      preservationAdjustment: 0.04,
      scoringBonus: 0.2
    },
    'Equipment': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on equipment/gear, show item clearly and completely, product-style framing for sports equipment',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },
    'Équipement': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS sur équipement/matériel, montrer l\'article clairement et complètement, cadrage style produit pour équipement sportif',
      preservationAdjustment: 0.05,
      scoringBonus: 0.15
    },
    'Progress': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'DOCUMENT progress/transformation, consistent framing for comparison, before/after style composition',
      preservationAdjustment: 0.06,
      scoringBonus: 0.2
    },
    'Progrès': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'DOCUMENTER progrès/transformation, cadrage cohérent pour comparaison, composition style avant/après',
      preservationAdjustment: 0.06,
      scoringBonus: 0.2
    },

    // ========== CREATIVE ART ==========
    'Full Scene': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'SHOW complete artistic scene, full creative vision, maximize creative freedom in composition',
      preservationAdjustment: -0.05,
      scoringBonus: 0.15
    },
    'Scène complète': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'MONTRER la scène artistique complète, vision créative complète, maximiser la liberté créative dans la composition',
      preservationAdjustment: -0.05,
      scoringBonus: 0.15
    },
    'Detail': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS on artistic detail (brush strokes, texture, technique), macro/close framing on craftsmanship',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Détail': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'FOCUS sur détail artistique (coups de pinceau, texture, technique), cadrage macro/rapproché sur le savoir-faire',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Medium-specific': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMIZE for specific artistic medium (painting, sculpture, digital art), frame to highlight medium characteristics',
      preservationAdjustment: 0.02,
      scoringBonus: 0.15
    },
    'Spécifique au médium': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'OPTIMISER pour médium artistique spécifique (peinture, sculpture, art numérique), cadrer pour mettre en valeur les caractéristiques du médium',
      preservationAdjustment: 0.02,
      scoringBonus: 0.15
    },
    'Texture': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'EMPHASIZE texture and surface quality, frame to showcase tactile/material qualities of artwork',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },
    'Texture artistique': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'METTRE L\'ACCENT sur texture et qualité de surface, cadrer pour valoriser les qualités tactiles/matérielles de l\'œuvre',
      preservationAdjustment: 0.03,
      scoringBonus: 0.15
    },

    // ========== ADS / MARKETING ==========
    'Product Ad': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'SHOWCASE product prominently for advertising, commercial-quality composition, eye-catching product framing',
      preservationAdjustment: 0.03,
      scoringBonus: 0.25
    },
    'Publicité produit': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'METTRE EN AVANT le produit pour publicité, composition qualité commerciale, cadrage produit accrocheur',
      preservationAdjustment: 0.03,
      scoringBonus: 0.25
    },
    'Lifestyle': {
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'SHOW lifestyle context, aspirational scene composition, product/subject in authentic lifestyle setting',
      preservationAdjustment: -0.02,
      scoringBonus: 0.2
    },
    'Style de vie': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: false,
      compositionRules: 'MONTRER contexte lifestyle, composition scène aspirationnelle, produit/sujet dans cadre de vie authentique',
      preservationAdjustment: -0.02,
      scoringBonus: 0.2
    },
    'Banner': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'OPTIMIZE for banner format, horizontal/wide composition, impactful visual for advertising banner',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },
    'Bannière': { // FR
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'OPTIMISER pour format bannière, composition horizontale/large, visuel percutant pour bannière publicitaire',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },
    'Story/Vertical': {
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'OPTIMIZE for vertical story format (9:16), mobile-first composition, engaging vertical framing',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
    },
    'Story/Vertical': { // FR duplicate handled below
      type: 'full-image',
      mandatoryForAllStrategies: true,
      compositionRules: 'OPTIMISER pour format story vertical (9:16), composition mobile-first, cadrage vertical engageant',
      preservationAdjustment: 0.02,
      scoringBonus: 0.2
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
