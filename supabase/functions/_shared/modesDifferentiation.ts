/**
 * MODES DIFFERENTIATION LOGIC
 * 
 * Centralized logic to differentiate FAITHFUL vs CREATIVE modes
 * across all intensity levels (SUBTLE, BALANCED, INTENSE)
 * 
 * FAITHFUL = Photographe technique puriste (corrections techniques seules)
 * CREATIVE = Artiste photographe (liberté artistique progressive)
 */

export type RenderMode = 'faithful' | 'creative';
export type IntensityMode = 'subtle' | 'balanced' | 'intense';

export interface ModePermissions {
  canChangePose: boolean;
  maxPoseAngle: number; // degrees
  canChangeBackground: boolean;
  backgroundChangeType: 'none' | 'blur-only' | 'blur-or-replace' | 'full-transform';
  canChangeTimeOfDay: boolean;
  canAddAccessories: boolean;
  maxAccessories: number;
  canModifyClothing: boolean;
  saturationRange: [number, number]; // [min%, max%]
  canAddCreativeEffects: boolean; // lens flare, light leaks
  preservationMinimum: number; // 0-1
  canReframe: boolean;
  maxReframeAngle: number; // degrees
  lightingChangeType: 'technical-only' | 'enhance-atmosphere' | 'transform-atmosphere' | 'full-creative';
  
  // 🆕 CRITÈRES DE DÉCISION ADAPTATIFS
  lightingTransformationCriteria: {
    requiresAnalysis: boolean;
    minScoreGap: number; // Écart minimum entre actuel et optimal
    contextualFactors: string[]; // Facteurs à analyser
    decisionFormula: string; // Formule de décision
  };
  
  saturationAdjustmentCriteria: {
    baselineRangeByCategory: Record<string, [number, number]>; // Gamme par category
    adjustmentFormula: string; // Formule d'ajustement
    maxDeviation: number; // Maximum absolu
    requiresPrediction: boolean; // Vérifier predictedGain avant application
  };
  
  backgroundReplacementCriteria: {
    compatibilityThreshold: number; // Score 0-1 minimum pour garder décor
    replacementTypes: string[]; // Types de remplacement selon context
    requiresLowPreservation: boolean; // Besoin preservation <X%
    minPredictedGain: number; // Gain minimum requis
  };
  
  compositionReframeCriteria: {
    compositionScoreThreshold: number; // Score 0-10 minimum
    maxAngleByMode: { subtle: number; balanced: number; intense: number };
    requiresHighAesthetic: boolean; // Besoin aestheticWeight >X%
  };
}

/**
 * Retourne les permissions exactes pour chaque combinaison renderMode × intensityMode × category
 */
export function getModePermissions(
  renderMode: RenderMode,
  intensityMode: IntensityMode,
  category: string
): ModePermissions {
  const isPortrait = category === 'Selfie/Portrait' || category === 'Couple/Group';
  
  // FAITHFUL MODE - Corrections techniques uniquement
  if (renderMode === 'faithful') {
    return {
      canChangePose: false,
      maxPoseAngle: 0,
      canChangeBackground: false,
      backgroundChangeType: 'none',
      canChangeTimeOfDay: false,
      canAddAccessories: false,
      maxAccessories: 0,
      canModifyClothing: false,
      saturationRange: intensityMode === 'intense' ? [-30, 30] : intensityMode === 'balanced' ? [-15, 15] : [-10, 10],
      canAddCreativeEffects: false,
      preservationMinimum: 1.0, // 100% preservation stricte
      canReframe: false,
      maxReframeAngle: 0,
      lightingChangeType: 'technical-only',
      
      // CRITÈRES TECHNIQUES UNIQUEMENT (pas de transformations créatives)
      lightingTransformationCriteria: {
        requiresAnalysis: true,
        minScoreGap: 0,
        contextualFactors: ['exposure', 'contrast', 'brightness'],
        decisionFormula: `TECHNICAL_CORRECTIONS_ONLY: exposition ±${intensityMode === 'intense' ? '35' : intensityMode === 'balanced' ? '20' : '10'}%, contraste technique`
      },
      
      saturationAdjustmentCriteria: {
        baselineRangeByCategory: {}, // Pas d'ajustement créatif
        adjustmentFormula: "white_balance_correction_only",
        maxDeviation: intensityMode === 'intense' ? 30 : intensityMode === 'balanced' ? 15 : 10,
        requiresPrediction: false
      },
      
      backgroundReplacementCriteria: {
        compatibilityThreshold: 1.0, // JAMAIS remplacer en faithful
        replacementTypes: [],
        requiresLowPreservation: false,
        minPredictedGain: Infinity // Impossible
      },
      
      compositionReframeCriteria: {
        compositionScoreThreshold: 10.0, // Jamais recadrer
        maxAngleByMode: { subtle: 0, balanced: 0, intense: 0 },
        requiresHighAesthetic: false
      }
    };
  }
  
  // CREATIVE MODE - Liberté progressive avec critères adaptatifs
  switch (intensityMode) {
    case 'subtle':
      return {
        canChangePose: false,
        maxPoseAngle: 0,
        canChangeBackground: true,
        backgroundChangeType: 'blur-only',
        canChangeTimeOfDay: false,
        canAddAccessories: false,
        maxAccessories: 0,
        canModifyClothing: false,
        saturationRange: [10, 15],
        canAddCreativeEffects: false,
        preservationMinimum: 0.99,
        canReframe: true,
        maxReframeAngle: 3,
        lightingChangeType: 'enhance-atmosphere',
        
        // CRITÈRES ADAPTATIFS
        lightingTransformationCriteria: {
          requiresAnalysis: true,
          minScoreGap: 0.3,
          contextualFactors: ['currentQuality', 'aestheticWeight'],
          decisionFormula: "IF (light_quality_score < 7) AND (aestheticWeight > 0.30) THEN enhance_subtly"
        },
        
        saturationAdjustmentCriteria: {
          baselineRangeByCategory: {
            'Nature': [15, 20],
            'Selfie/Portrait': [10, 15],
            'Couple/Group': [10, 15],
            'Product': [12, 18],
            'Food/Beverage': [15, 20],
            'Fashion': [12, 18]
          },
          adjustmentFormula: "(optimal - current) × 0.5 × aestheticWeight",
          maxDeviation: 20,
          requiresPrediction: true
        },
        
        backgroundReplacementCriteria: {
          compatibilityThreshold: 0.3, // Seulement si très incompatible
          replacementTypes: ['blur-only'],
          requiresLowPreservation: false,
          minPredictedGain: 0.5
        },
        
        compositionReframeCriteria: {
          compositionScoreThreshold: 8.0,
          maxAngleByMode: { subtle: 2, balanced: 5, intense: 15 },
          requiresHighAesthetic: false
        }
      };
    
    case 'balanced':
      return {
        canChangePose: isPortrait,
        maxPoseAngle: 5,
        canChangeBackground: true,
        backgroundChangeType: 'blur-or-replace',
        canChangeTimeOfDay: false,
        canAddAccessories: isPortrait,
        maxAccessories: 1,
        canModifyClothing: false,
        saturationRange: isPortrait ? [20, 30] : [25, 35],
        canAddCreativeEffects: false,
        preservationMinimum: 0.98,
        canReframe: true,
        maxReframeAngle: 5,
        lightingChangeType: 'transform-atmosphere',
        
        // CRITÈRES ADAPTATIFS
        lightingTransformationCriteria: {
          requiresAnalysis: true,
          minScoreGap: 0.5,
          contextualFactors: ['derivative', 'currentTemp', 'aestheticWeight'],
          decisionFormula: "IF (abs(currentTemp - optimalTemp) > 300K) AND (aestheticWeight > 0.35) AND (predictedGain > 0.5) THEN transform_moderate"
        },
        
        saturationAdjustmentCriteria: {
          baselineRangeByCategory: {
            'Nature': [30, 40],
            'Selfie/Portrait': [20, 30],
            'Couple/Group': [20, 30],
            'Product': [25, 35],
            'Food/Beverage': [30, 40],
            'Fashion': [25, 35]
          },
          adjustmentFormula: "(optimal - current) × 0.7 × aestheticWeight × (1 - preservationWeight)",
          maxDeviation: 40,
          requiresPrediction: true
        },
        
        backgroundReplacementCriteria: {
          compatibilityThreshold: 0.6,
          replacementTypes: ['bokeh', 'contextual-replacement'],
          requiresLowPreservation: true,
          minPredictedGain: 0.7
        },
        
        compositionReframeCriteria: {
          compositionScoreThreshold: 7.5,
          maxAngleByMode: { subtle: 2, balanced: 5, intense: 15 },
          requiresHighAesthetic: true
        }
      };
    
    case 'intense':
      return {
        canChangePose: isPortrait,
        maxPoseAngle: 15,
        canChangeBackground: true,
        backgroundChangeType: 'full-transform',
        canChangeTimeOfDay: true,
        canAddAccessories: isPortrait,
        maxAccessories: 3,
        canModifyClothing: isPortrait,
        saturationRange: [40, 50],
        canAddCreativeEffects: true,
        preservationMinimum: 0.95,
        canReframe: true,
        maxReframeAngle: 15,
        lightingChangeType: 'full-creative',
        
        // CRITÈRES ADAPTATIFS
        lightingTransformationCriteria: {
          requiresAnalysis: true,
          minScoreGap: 0.8,
          contextualFactors: ['derivative', 'currentTemp', 'aestheticWeight', 'preservationWeight'],
          decisionFormula: "IF (abs(currentTemp - optimalTemp(derivative)) > 400K) AND (aestheticWeight > 0.45) AND (preservationWeight < 0.60) AND (predictedGain > 0.8) THEN transform_full"
        },
        
        saturationAdjustmentCriteria: {
          baselineRangeByCategory: {
            'Nature': [40, 50],
            'Selfie/Portrait': [25, 35],
            'Couple/Group': [25, 35],
            'Product': [30, 40],
            'Food/Beverage': [35, 45],
            'Fashion': [35, 45]
          },
          adjustmentFormula: "(optimal - current) × 0.9 × aestheticWeight × (1 - preservationWeight)",
          maxDeviation: 50,
          requiresPrediction: true
        },
        
        backgroundReplacementCriteria: {
          compatibilityThreshold: 0.6,
          replacementTypes: ['studio', 'nature', 'urban', 'weather-change', 'lifestyle'],
          requiresLowPreservation: true,
          minPredictedGain: 1.0
        },
        
        compositionReframeCriteria: {
          compositionScoreThreshold: 7.0,
          maxAngleByMode: { subtle: 2, balanced: 5, intense: 15 },
          requiresHighAesthetic: true
        }
      };
    
    default:
      return getModePermissions(renderMode, 'balanced', category);
  }
}

/**
 * Retourne la description textuelle du mode pour logging/UI
 */
export function getModeDescription(
  renderMode: RenderMode,
  intensityMode: IntensityMode
): string {
  if (renderMode === 'faithful') {
    return {
      'subtle': 'FAITHFUL SUBTLE - Micro-corrections techniques invisibles',
      'balanced': 'FAITHFUL BALANCED - Corrections techniques standards',
      'intense': 'FAITHFUL INTENSE - Corrections techniques maximales'
    }[intensityMode] || 'FAITHFUL';
  }
  
  return {
    'subtle': 'CREATIVE SUBTLE - Améliorations visibles mais naturelles',
    'balanced': 'CREATIVE BALANCED - Transformations clairement perceptibles',
    'intense': 'CREATIVE INTENSE - Transformation artistique complète'
  }[intensityMode] || 'CREATIVE';
}

/**
 * Valide si une transformation proposée est conforme aux permissions du mode
 */
export function validateTransformation(
  renderMode: RenderMode,
  intensityMode: IntensityMode,
  category: string,
  proposedChanges: {
    poseAngle?: number;
    backgroundChanged?: boolean;
    timeOfDayChanged?: boolean;
    accessoriesAdded?: number;
    saturationIncrease?: number;
    reframeAngle?: number;
    creativeEffectsUsed?: boolean;
  }
): { valid: boolean; reason?: string } {
  const permissions = getModePermissions(renderMode, intensityMode, category);
  
  // Validation pose
  if (proposedChanges.poseAngle && proposedChanges.poseAngle > 0) {
    if (!permissions.canChangePose) {
      return { valid: false, reason: `Pose changes not allowed in ${renderMode} ${intensityMode} mode` };
    }
    if (proposedChanges.poseAngle > permissions.maxPoseAngle) {
      return { valid: false, reason: `Pose angle ${proposedChanges.poseAngle}° exceeds max ${permissions.maxPoseAngle}°` };
    }
  }
  
  // Validation background
  if (proposedChanges.backgroundChanged && !permissions.canChangeBackground) {
    return { valid: false, reason: `Background changes not allowed in ${renderMode} mode` };
  }
  
  // Validation time of day
  if (proposedChanges.timeOfDayChanged && !permissions.canChangeTimeOfDay) {
    return { valid: false, reason: `Time of day changes not allowed in ${renderMode} ${intensityMode} mode` };
  }
  
  // Validation accessories
  if (proposedChanges.accessoriesAdded && proposedChanges.accessoriesAdded > 0) {
    if (!permissions.canAddAccessories) {
      return { valid: false, reason: `Accessory additions not allowed in ${renderMode} ${intensityMode} mode` };
    }
    if (proposedChanges.accessoriesAdded > permissions.maxAccessories) {
      return { valid: false, reason: `Accessories count ${proposedChanges.accessoriesAdded} exceeds max ${permissions.maxAccessories}` };
    }
  }
  
  // Validation saturation
  if (proposedChanges.saturationIncrease !== undefined) {
    const [minSat, maxSat] = permissions.saturationRange;
    if (proposedChanges.saturationIncrease < minSat || proposedChanges.saturationIncrease > maxSat) {
      return { valid: false, reason: `Saturation ${proposedChanges.saturationIncrease}% outside allowed range [${minSat}, ${maxSat}]%` };
    }
  }
  
  // Validation creative effects
  if (proposedChanges.creativeEffectsUsed && !permissions.canAddCreativeEffects) {
    return { valid: false, reason: `Creative effects not allowed in ${renderMode} ${intensityMode} mode` };
  }
  
  // Validation reframe
  if (proposedChanges.reframeAngle && proposedChanges.reframeAngle > 0) {
    if (!permissions.canReframe) {
      return { valid: false, reason: `Reframing not allowed in ${renderMode} mode` };
    }
    if (proposedChanges.reframeAngle > permissions.maxReframeAngle) {
      return { valid: false, reason: `Reframe angle ${proposedChanges.reframeAngle}° exceeds max ${permissions.maxReframeAngle}°` };
    }
  }
  
  return { valid: true };
}
