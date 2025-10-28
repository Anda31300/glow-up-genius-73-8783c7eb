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
      lightingChangeType: 'technical-only'
    };
  }
  
  // CREATIVE MODE - Liberté progressive selon intensité
  switch (intensityMode) {
    case 'subtle':
      return {
        canChangePose: false, // Aucun changement pose en subtle
        maxPoseAngle: 0,
        canChangeBackground: true,
        backgroundChangeType: 'blur-only', // Bokeh artistique uniquement
        canChangeTimeOfDay: false,
        canAddAccessories: false,
        maxAccessories: 0,
        canModifyClothing: false,
        saturationRange: [10, 15], // +10-15% saturation
        canAddCreativeEffects: false,
        preservationMinimum: 0.99, // 99% reconnaissance
        canReframe: true,
        maxReframeAngle: 3, // Micro-recadrage
        lightingChangeType: 'enhance-atmosphere' // Glow, soft light
      };
    
    case 'balanced':
      return {
        canChangePose: isPortrait, // Micro-ajustements portraits uniquement
        maxPoseAngle: 5,
        canChangeBackground: true,
        backgroundChangeType: 'blur-or-replace', // Bokeh OU remplacement si incompatible
        canChangeTimeOfDay: false, // Pas de changement dramatique
        canAddAccessories: isPortrait,
        maxAccessories: 1, // 1 accessoire cohérent
        canModifyClothing: false,
        saturationRange: isPortrait ? [20, 30] : [25, 35], // +20-30% portraits, +25-35% autres
        canAddCreativeEffects: false,
        preservationMinimum: 0.98, // 98% reconnaissance
        canReframe: true,
        maxReframeAngle: 5,
        lightingChangeType: 'transform-atmosphere' // Golden hour subtil, éclairage contour
      };
    
    case 'intense':
      return {
        canChangePose: isPortrait,
        maxPoseAngle: 15,
        canChangeBackground: true,
        backgroundChangeType: 'full-transform', // Transformation complète
        canChangeTimeOfDay: true, // Permission complète
        canAddAccessories: isPortrait,
        maxAccessories: 3, // 2-3 accessoires
        canModifyClothing: isPortrait, // Si gain +1.5pts minimum
        saturationRange: [40, 50], // +40-50% saturation
        canAddCreativeEffects: true, // Lens flare, light leaks
        preservationMinimum: 0.95, // 95% reconnaissance
        canReframe: true,
        maxReframeAngle: 15,
        lightingChangeType: 'full-creative' // Changement heure, effets dramatiques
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
