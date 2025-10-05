/**
 * INTENSITY MATRIX
 * 
 * Defines precise modification parameters for 3 intensity levels across different focus areas
 * Based on scientific principles and user expectations
 * 
 * Intensity levels:
 * - INTENSE: 70-95% modification (radical transformation)
 * - BALANCED: 35-60% modification (noticeable but harmonious)
 * - SUBTLE: 10-30% modification (refinement and polish)
 */

export interface IntensityParameters {
  replacement?: string;      // For background replacement
  blur?: string;             // Blur/depth effects
  color_shift?: string;      // Color modifications
  exposure?: string;         // Lighting exposure
  temperature?: string;      // Color temperature
  highlights?: string;       // Highlight adjustments
  shadows?: string;          // Shadow adjustments
  saturation?: string;       // Color saturation
  vibrance?: string;         // Color vibrance
  hue_shift?: string;        // Hue modifications
  amount?: string;           // Sharpness amount
  radius?: string;           // Sharpness radius
  threshold?: string;        // Sharpness threshold
  crop?: string;             // Composition crop
  rotation?: string;         // Rotation adjustments
  perspective?: string;      // Perspective corrections
  description?: string;      // Human-readable description
}

export interface IntensityLevel {
  intense: IntensityParameters;
  balanced: IntensityParameters;
  subtle: IntensityParameters;
}

type IntensityMode = 'intense' | 'balanced' | 'subtle';

// Intensity matrix for all focus areas
const INTENSITY_MATRIX: Record<string, IntensityLevel> = {
  // ===== BACKGROUND =====
  "Background": {
    intense: {
      replacement: "80-95%",
      blur: "+60-80%",
      color_shift: "±40-60%",
      description: "Remplacement complet du fond avec nouvelle ambiance, flou bokeh prononcé, transformation radicale"
    },
    balanced: {
      replacement: "40-60%",
      blur: "+30-45%",
      color_shift: "±20-35%",
      description: "Modification significative du fond, ajustement d'ambiance, flou modéré"
    },
    subtle: {
      replacement: "15-30%",
      blur: "+10-20%",
      color_shift: "±5-15%",
      description: "Raffinement subtil du fond, légère amélioration de la profondeur"
    }
  },
  
  // ===== LIGHTING =====
  "Lighting": {
    intense: {
      exposure: "±1.2-1.8 stops",
      temperature: "±1200-2200K",
      highlights: "±40-60%",
      shadows: "±40-60%",
      description: "Transformation visible de l'éclairage, amélioration dramatique mais professionnelle"
    },
    balanced: {
      exposure: "±1-1.5 stops",
      temperature: "±1000-2000K",
      highlights: "±30-50%",
      shadows: "±30-50%",
      description: "Ajustement notable de l'éclairage, amélioration de la balance, contraste équilibré"
    },
    subtle: {
      exposure: "±0.3-0.7 stops",
      temperature: "±300-800K",
      highlights: "±10-25%",
      shadows: "±10-25%",
      description: "Correction légère de l'exposition, affinement des zones claires/sombres"
    }
  },
  
  // ===== COLORS =====
  "Colors": {
    intense: {
      saturation: "±30-50%",
      vibrance: "±40-60%",
      hue_shift: "±18-35°",
      color_shift: "±25-45%",
      description: "Transformation visible des couleurs, palette améliorée, saturation professionnelle"
    },
    balanced: {
      saturation: "±25-45%",
      vibrance: "±30-55%",
      hue_shift: "±15-28°",
      color_shift: "±20-35%",
      description: "Ajustement significatif des couleurs, harmonisation, saturation modérée"
    },
    subtle: {
      saturation: "±8-20%",
      vibrance: "±10-25%",
      hue_shift: "±3-12°",
      color_shift: "±5-15%",
      description: "Correction délicate des couleurs, légère amélioration de la vivacité"
    }
  },
  
  // ===== SHARPNESS/DETAILS =====
  "Sharpness": {
    intense: {
      amount: "150-250%",
      radius: "2.0-3.5px",
      threshold: "1-3",
      description: "Netteté maximale, détails ultra-définis, clarté professionnelle"
    },
    balanced: {
      amount: "80-140%",
      radius: "1.0-2.0px",
      threshold: "2-5",
      description: "Amélioration notable de la netteté, détails bien définis"
    },
    subtle: {
      amount: "30-70%",
      radius: "0.5-1.0px",
      threshold: "4-8",
      description: "Léger rehaussement des détails, finesse naturelle"
    }
  },
  
  // ===== COMPOSITION =====
  "Composition": {
    intense: {
      crop: "20-40%",
      rotation: "±10-25°",
      perspective: "±20-35%",
      description: "Recomposition majeure, nouveau cadrage, perspective corrigée"
    },
    balanced: {
      crop: "8-18%",
      rotation: "±3-8°",
      perspective: "±8-18%",
      description: "Ajustement du cadrage, amélioration de l'équilibre, légère correction"
    },
    subtle: {
      crop: "2-6%",
      rotation: "±0.5-2°",
      perspective: "±2-6%",
      description: "Affinement subtil du cadrage, micro-ajustements"
    }
  },
  
  // ===== FULL PHOTO (combination) =====
  "Full Photo": {
    intense: {
      exposure: "±1.0-1.6 stops",
      saturation: "±25-45%",
      amount: "100-160%",
      blur: "+30-50%",
      color_shift: "±20-38%",
      description: "Transformation complète visible mais équilibrée: éclairage, couleurs, netteté, composition"
    },
    balanced: {
      exposure: "±0.7-1.3 stops",
      saturation: "±20-40%",
      amount: "60-110%",
      blur: "+20-35%",
      color_shift: "±15-28%",
      description: "Amélioration globale harmonieuse de tous les aspects"
    },
    subtle: {
      exposure: "±0.2-0.5 stops",
      saturation: "±8-18%",
      amount: "25-55%",
      blur: "+8-18%",
      color_shift: "±5-12%",
      description: "Raffinement général, touches légères sur tous les aspects"
    }
  },
  
  // ===== STYLE/FILTERS =====
  "Style": {
    intense: {
      color_shift: "±30-55%",
      saturation: "±40-70%",
      exposure: "±1.0-1.8 stops",
      description: "Style artistique visible, filtre créatif professionnel, identité visuelle distinctive"
    },
    balanced: {
      color_shift: "±25-45%",
      saturation: "±30-55%",
      exposure: "±0.7-1.3 stops",
      description: "Style cohérent, filtre modéré, ambiance définie"
    },
    subtle: {
      color_shift: "±8-20%",
      saturation: "±10-25%",
      exposure: "±0.2-0.5 stops",
      description: "Touche stylistique légère, filtre discret"
    }
  },
  
  // ===== COMPOSITION REFRAME (NEW - For intense mode dynamic angles) =====
  "Composition Reframe": {
    intense: {
      rotation: "±10-15°",
      crop: "15-25%",
      perspective: "±8-15%",
      description: "Recadrage dynamique audacieux, angle ajusté, perspective optimisée pour composition impactante"
    },
    balanced: {
      rotation: "±3-8°",
      crop: "8-15%",
      perspective: "±5-10%",
      description: "Recadrage modéré, léger ajustement d'angle, composition améliorée"
    },
    subtle: {
      rotation: "±1-3°",
      crop: "2-6%",
      perspective: "±2-5%",
      description: "Micro-ajustements de cadrage, composition affinée"
    }
  },

  // ===== OUTFIT/LOOK =====
  "Outfit": {
    intense: {
      exposure: "±1.2-1.8 stops",
      saturation: "±35-55%",
      amount: "100-180%",
      color_shift: "±25-40%",
      temperature: "±1200-2200K",
      description: "Ambiance forte sculptant le vêtement, éclairage dramatique mais naturel, mise en valeur maximale sans modifier couleurs/patterns du vêtement, préservation stricte du visage"
    },
    balanced: {
      exposure: "±0.8-1.4 stops",
      saturation: "±25-45%",
      amount: "70-130%",
      color_shift: "±15-30%",
      temperature: "±800-1600K",
      description: "Ambiance perceptible mais naturelle, renfort contraste/texture sans sur-traitement, mise en valeur équilibrée, préservation visage/vêtements"
    },
    subtle: {
      exposure: "±0.3-0.7 stops",
      saturation: "±10-25%",
      amount: "30-70%",
      color_shift: "±5-15%",
      temperature: "±300-800K",
      description: "Micro-ajustements peau/lumière, rendu très proche de l'original, finesse maximale"
    }
  },
  
  // ===== FOOD STYLING =====
  "Food Styling": {
    intense: {
      saturation: "±50-75%",
      vibrance: "±60-85%",
      amount: "130-220%",
      temperature: "±1500-2800K",
      description: "Présentation gastronomique maximale, couleurs éclatantes, détails appétissants"
    },
    balanced: {
      saturation: "±25-45%",
      vibrance: "±30-55%",
      amount: "70-120%",
      temperature: "±700-1400K",
      description: "Styling appétissant, couleurs attrayantes, netteté équilibrée"
    },
    subtle: {
      saturation: "±10-22%",
      vibrance: "±12-28%",
      amount: "30-65%",
      temperature: "±200-600K",
      description: "Amélioration naturelle, présentation raffinée"
    }
  },
  
  // ===== PORTRAIT STUDIO =====
  "Portrait Studio": {
    intense: {
      exposure: "±1.2-2.0 stops",
      highlights: "±50-70%",
      shadows: "±45-65%",
      amount: "80-150%",
      description: "Éclairage studio professionnel, contraste visible et équilibré, définition optimale"
    },
    balanced: {
      exposure: "±0.8-1.5 stops",
      highlights: "±35-60%",
      shadows: "±30-55%",
      amount: "55-100%",
      description: "Éclairage studio équilibré, contraste agréable, netteté professionnelle"
    },
    subtle: {
      exposure: "±0.3-0.7 stops",
      highlights: "±12-30%",
      shadows: "±10-28%",
      amount: "25-50%",
      description: "Raffinement studio subtil, ajustements doux"
    }
  },
  
  // ===== DEFAULT (fallback) =====
  "default": {
    intense: {
      exposure: "±1.0-1.8 stops",
      saturation: "±25-48%",
      amount: "85-150%",
      color_shift: "±20-38%",
      description: "Transformation visible et professionnelle"
    },
    balanced: {
      exposure: "±0.7-1.3 stops",
      saturation: "±20-40%",
      amount: "55-100%",
      color_shift: "±15-28%",
      description: "Amélioration équilibrée et harmonieuse"
    },
    subtle: {
      exposure: "±0.2-0.5 stops",
      saturation: "±8-18%",
      amount: "25-50%",
      color_shift: "±5-12%",
      description: "Raffinement subtil et naturel"
    }
  }
};

/**
 * Get intensity parameters for a specific focus and mode
 */
export function getIntensityParameters(
  focus: string,
  mode: IntensityMode
): IntensityParameters {
  // Normalize focus name (handle French/English variations)
  const normalizedFocus = normalizeFocusName(focus);
  
  // Get intensity level or fall back to default
  const intensityLevel = INTENSITY_MATRIX[normalizedFocus] || INTENSITY_MATRIX["default"];
  
  console.log(`[IntensityMatrix] Focus: "${focus}" → "${normalizedFocus}" | Mode: ${mode}`);
  
  return intensityLevel[mode];
}

/**
 * Normalize focus names to handle variations
 */
function normalizeFocusName(focus: string): string {
  const mappings: Record<string, string> = {
    "Arrière-plan": "Background",
    "Background": "Background",
    "Éclairage": "Lighting",
    "Lighting": "Lighting",
    "Couleurs": "Colors",
    "Colors": "Colors",
    "Netteté/Détails": "Sharpness",
    "Sharpness": "Sharpness",
    "Details": "Sharpness",
    "Composition": "Composition",
    "Photo Complète": "Full Photo",
    "Full Photo": "Full Photo",
    "Complete Photo": "Full Photo",
    "Style Enhancement": "Style",
    "Style": "Style",
    "Food Styling": "Food Styling",
    "Portrait Studio": "Portrait Studio",
    "Full Product": "Full Photo",
    "Complete Look": "Full Photo",
    "Outfit": "Outfit",
    "Make-up": "Make-up",
    "Upper Body": "Portrait Studio",
    "Full Body": "Full Photo",
    "Face": "Portrait Studio",
    "Full Image": "Full Photo",
    "professional_background": "Background",
    "studio_lighting": "Lighting",
    "color_enhancement": "Colors",
    "detail_sharpness": "Sharpness"
  };
  
  return mappings[focus] || focus;
}

/**
 * Get intensity mode from enhancement mode string
 */
export function getIntensityMode(enhancementMode?: string): IntensityMode {
  if (!enhancementMode) return 'balanced';
  
  const mode = enhancementMode.toLowerCase();
  
  if (mode.includes('intense') || mode.includes('fort')) {
    return 'intense';
  }
  if (mode.includes('subtil') || mode.includes('subtle') || mode.includes('léger')) {
    return 'subtle';
  }
  
  return 'balanced';
}

/**
 * Format intensity parameters for prompt
 */
export function formatIntensityForPrompt(params: IntensityParameters): string {
  const parts: string[] = [];
  
  if (params.description) {
    parts.push(`OBJECTIF: ${params.description}`);
  }
  
  if (params.replacement) {
    parts.push(`Remplacement: ${params.replacement}`);
  }
  if (params.blur) {
    parts.push(`Flou/Profondeur: ${params.blur}`);
  }
  if (params.exposure) {
    parts.push(`Exposition: ${params.exposure}`);
  }
  if (params.temperature) {
    parts.push(`Température: ${params.temperature}`);
  }
  if (params.saturation) {
    parts.push(`Saturation: ${params.saturation}`);
  }
  if (params.amount) {
    parts.push(`Netteté: ${params.amount}`);
  }
  if (params.color_shift) {
    parts.push(`Modification couleur: ${params.color_shift}`);
  }
  
  return parts.join(' | ');
}
