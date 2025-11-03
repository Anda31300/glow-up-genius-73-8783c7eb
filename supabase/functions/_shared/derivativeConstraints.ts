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
