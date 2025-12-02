/**
 * CONVERSATIONAL TRANSLATOR
 *
 * Translates technical parameters from IntensityMatrix into natural language
 * instructions that Nano Banana (img2img model) can understand and execute.
 *
 * 🎯 PROBLEM SOLVED:
 * - Nano Banana doesn't understand "±1.8 stops" or "25-48%" (technical jargon)
 * - It only responds to natural language prompts
 *
 * 💡 SOLUTION:
 * - Convert "±1.8 stops" → "Dramatically increase the brightness by about 1.5-2 exposure stops"
 * - Convert "25-48%" → "Boost color saturation significantly to make colors more vibrant"
 * - Modulate language intensity based on mode (subtle = gentle, intense = dramatic)
 * - Integrate derivatives to contextualize instructions (vacation = beach lighting)
 */

import { IntensityParameters } from './intensityMatrix.ts';

export interface TranslationContext {
  mode: 'subtle' | 'balanced' | 'intense';
  focus: string;
  technicalParams: IntensityParameters;
  derivative?: string;
  llamaDirectives?: string; // Specific directives from Llama strategy
}

/**
 * Translate technical parameters to conversational instructions
 * Returns a clean, natural language prompt that Nano Banana can execute
 */
export function translateToConversational(ctx: TranslationContext): string {
  const { mode, focus, technicalParams, derivative, llamaDirectives } = ctx;

  const instructions: string[] = [];

  // 1. EXPOSURE (Brightness/Lighting)
  if (technicalParams.exposure) {
    instructions.push(translateExposure(technicalParams.exposure, mode, derivative));
  }

  // 2. TEMPERATURE (Color warmth)
  if (technicalParams.temperature) {
    instructions.push(translateTemperature(technicalParams.temperature, mode, derivative));
  }

  // 3. HIGHLIGHTS & SHADOWS
  if (technicalParams.highlights || technicalParams.shadows) {
    instructions.push(translateHighlightsShadows(
      technicalParams.highlights,
      technicalParams.shadows,
      mode
    ));
  }

  // 4. SATURATION & VIBRANCE (Color intensity)
  if (technicalParams.saturation || technicalParams.vibrance) {
    instructions.push(translateColorIntensity(
      technicalParams.saturation,
      technicalParams.vibrance,
      mode
    ));
  }

  // 5. BACKGROUND REPLACEMENT
  if (technicalParams.replacement) {
    instructions.push(translateBackgroundReplacement(
      technicalParams.replacement,
      mode,
      derivative,
      focus
    ));
  }

  // 6. BLUR/DEPTH
  if (technicalParams.blur) {
    instructions.push(translateBlur(technicalParams.blur, mode));
  }

  // 7. SHARPNESS
  if (technicalParams.amount) {
    instructions.push(translateSharpness(technicalParams.amount, mode));
  }

  // 8. COLOR SHIFT (Hue adjustments)
  if (technicalParams.color_shift) {
    instructions.push(translateColorShift(technicalParams.color_shift, mode, derivative));
  }

  // 9. Llama-specific directives (if provided)
  if (llamaDirectives) {
    instructions.push(modulateLlamaDirectives(llamaDirectives, mode));
  }

  // Combine all instructions with appropriate connectors
  return instructions.filter(i => i.length > 0).join(' ');
}

/**
 * EXPOSURE TRANSLATION
 * Technical: "±1.8 stops"
 * Natural: "Dramatically increase brightness by about 1.5-2 exposure stops"
 */
function translateExposure(exposure: string, mode: string, derivative?: string): string {
  const value = parseRangeValue(exposure);

  // Contextual modifiers based on derivative
  const contextPrefix = derivative ? getDerivativeContext(derivative, 'lighting') : '';

  if (mode === 'intense') {
    if (value.max >= 1.5) {
      return `${contextPrefix}Dramatically increase the overall brightness and make the image significantly brighter.`.trim();
    } else if (value.min < 0) {
      return `${contextPrefix}Significantly darken the image to create a moodier atmosphere.`.trim();
    }
  } else if (mode === 'balanced') {
    if (value.max >= 1.0) {
      return `${contextPrefix}Noticeably brighten the image to improve exposure.`.trim();
    } else if (value.min < 0) {
      return `${contextPrefix}Moderately darken the image for better mood.`.trim();
    }
  } else { // subtle
    if (value.max >= 0.5) {
      return `${contextPrefix}Gently brighten the image with subtle exposure adjustments.`.trim();
    } else if (value.min < 0) {
      return `${contextPrefix}Slightly reduce brightness for a more subdued look.`.trim();
    }
  }

  return '';
}

/**
 * TEMPERATURE TRANSLATION
 * Technical: "±1200-2200K"
 * Natural: "Apply warm golden tones around 2000-2500K for a sunset feel"
 */
function translateTemperature(temperature: string, mode: string, derivative?: string): string {
  const value = parseRangeValue(temperature);

  // Determine if warming or cooling
  const isWarming = value.max > 0;
  const contextPrefix = derivative ? getDerivativeContext(derivative, 'temperature') : '';

  if (mode === 'intense') {
    if (isWarming && value.max >= 1500) {
      return `${contextPrefix}Apply strong warm golden tones (around 2000-2500K) to create a sunset or golden hour atmosphere.`.trim();
    } else if (!isWarming && Math.abs(value.min) >= 1500) {
      return `${contextPrefix}Apply cool blue tones to create a crisp, modern look.`.trim();
    }
  } else if (mode === 'balanced') {
    if (isWarming) {
      return `${contextPrefix}Add moderate warm tones to enhance the image warmth.`.trim();
    } else {
      return `${contextPrefix}Add subtle cool tones for a fresher appearance.`.trim();
    }
  } else { // subtle
    if (isWarming) {
      return `${contextPrefix}Gently warm the color temperature for a softer feel.`.trim();
    } else {
      return `${contextPrefix}Slightly cool the color temperature.`.trim();
    }
  }

  return '';
}

/**
 * HIGHLIGHTS & SHADOWS TRANSLATION
 * Technical: "±40-60%"
 * Natural: "Soften shadows by about 40-60% and brighten highlights moderately"
 */
function translateHighlightsShadows(
  highlights?: string,
  shadows?: string,
  mode?: string
): string {
  const parts: string[] = [];

  if (shadows) {
    const value = parseRangeValue(shadows);
    if (mode === 'intense') {
      if (value.max > 0) {
        parts.push('dramatically soften and lighten all shadows by 60-80%');
      } else {
        parts.push('significantly deepen shadows for contrast');
      }
    } else if (mode === 'balanced') {
      if (value.max > 0) {
        parts.push('noticeably soften shadows by 30-40%');
      } else {
        parts.push('moderately deepen shadows');
      }
    } else {
      if (value.max > 0) {
        parts.push('gently lighten shadows by 15-20%');
      }
    }
  }

  if (highlights) {
    const value = parseRangeValue(highlights);
    if (mode === 'intense') {
      if (value.max > 0) {
        parts.push('boost highlights significantly to create luminosity');
      } else {
        parts.push('tame bright highlights to prevent blown-out areas');
      }
    } else if (mode === 'balanced') {
      if (value.max > 0) {
        parts.push('moderately enhance highlights');
      }
    } else {
      if (value.max > 0) {
        parts.push('slightly brighten highlights');
      }
    }
  }

  if (parts.length === 0) return '';

  return parts.length === 1
    ? `${parts[0].charAt(0).toUpperCase()}${parts[0].slice(1)}.`
    : `${parts[0].charAt(0).toUpperCase()}${parts[0].slice(1)}, and ${parts[1]}.`;
}

/**
 * COLOR INTENSITY TRANSLATION (Saturation/Vibrance)
 * Technical: "±25-48%"
 * Natural: "Boost color saturation significantly to make colors more vibrant"
 */
function translateColorIntensity(
  saturation?: string,
  vibrance?: string,
  mode?: string
): string {
  const satValue = saturation ? parseRangeValue(saturation) : null;
  const vibValue = vibrance ? parseRangeValue(vibrance) : null;

  // Use the larger value as reference
  const maxValue = Math.max(satValue?.max || 0, vibValue?.max || 0);
  const isIncreasing = maxValue > 0;

  if (mode === 'intense') {
    if (isIncreasing) {
      return 'Dramatically boost color saturation and vibrance to make all colors highly vivid and eye-catching.';
    } else {
      return 'Significantly desaturate colors for a muted, artistic look.';
    }
  } else if (mode === 'balanced') {
    if (isIncreasing) {
      return 'Noticeably increase color saturation to make colors more vibrant and appealing.';
    } else {
      return 'Moderately reduce color saturation for a more subdued palette.';
    }
  } else { // subtle
    if (isIncreasing) {
      return 'Gently enhance color saturation to add a touch more vibrancy.';
    } else {
      return 'Slightly reduce color intensity for a natural look.';
    }
  }
}

/**
 * BACKGROUND REPLACEMENT TRANSLATION
 * Technical: "80-95% replacement"
 * Natural: "Completely replace the background with a tropical beach scene (ocean, sand, palm trees)"
 */
function translateBackgroundReplacement(
  replacement: string,
  mode: string,
  derivative?: string,
  focus?: string
): string {
  const value = parseRangeValue(replacement);

  // Determine what to replace with based on derivative
  let newBackground = 'a more attractive setting';

  if (derivative) {
    newBackground = getDerivativeBackground(derivative);
  }

  if (mode === 'intense' && value.max >= 70) {
    return `Completely replace the current background with ${newBackground}. The new background must be dramatically different and highly visible. Ensure strong subject-background separation using depth of field.`;
  } else if (mode === 'balanced' && value.max >= 40) {
    return `Significantly transform the background to ${newBackground}. Make the change clearly visible while maintaining harmony.`;
  } else if (mode === 'subtle') {
    return `Subtly adjust the background tones and atmosphere without major replacement. Keep changes minimal.`;
  }

  return '';
}

/**
 * BLUR/DEPTH TRANSLATION
 * Technical: "+60-80%"
 * Natural: "Apply strong bokeh effect with significant background blur"
 */
function translateBlur(blur: string, mode: string): string {
  const value = parseRangeValue(blur);

  if (mode === 'intense' && value.max >= 50) {
    return 'Apply a strong bokeh effect with pronounced background blur to create excellent subject separation.';
  } else if (mode === 'balanced' && value.max >= 25) {
    return 'Add moderate background blur to improve depth and focus attention on the subject.';
  } else if (mode === 'subtle') {
    return 'Apply gentle background softening to subtly enhance depth.';
  }

  return '';
}

/**
 * SHARPNESS TRANSLATION
 * Technical: "150-250%"
 * Natural: "Dramatically sharpen the image to bring out fine details"
 */
function translateSharpness(amount: string, mode: string): string {
  const value = parseRangeValue(amount);

  if (mode === 'intense' && value.max >= 140) {
    return 'Dramatically sharpen the entire image to maximize detail clarity and definition.';
  } else if (mode === 'balanced' && value.max >= 70) {
    return 'Noticeably increase sharpness to enhance detail definition.';
  } else if (mode === 'subtle') {
    return 'Apply subtle sharpening to gently enhance detail clarity.';
  }

  return '';
}

/**
 * COLOR SHIFT TRANSLATION
 * Technical: "±40-60%"
 * Natural: "Apply creative color grading with visible hue shifts"
 */
function translateColorShift(colorShift: string, mode: string, derivative?: string): string {
  const value = parseRangeValue(colorShift);

  const contextPrefix = derivative ? getDerivativeContext(derivative, 'color') : '';

  if (mode === 'intense' && value.max >= 35) {
    return `${contextPrefix}Apply dramatic creative color grading with bold hue shifts for artistic impact.`.trim();
  } else if (mode === 'balanced' && value.max >= 20) {
    return `${contextPrefix}Apply moderate color grading to enhance the overall aesthetic.`.trim();
  } else if (mode === 'subtle') {
    return `${contextPrefix}Apply gentle color adjustments to refine the color palette.`.trim();
  }

  return '';
}

/**
 * MODULATE LLAMA DIRECTIVES BY MODE
 * Adjusts the intensity of specific Llama directives based on mode
 *
 * Example:
 * - Input: "soften shadows by 40%"
 * - Subtle: "gently soften shadows by 15-20%"
 * - Intense: "dramatically soften shadows by 60-80%"
 */
function modulateLlamaDirectives(directives: string, mode: string): string {
  let modulated = directives;

  // Replace intensity adverbs based on mode
  if (mode === 'intense') {
    modulated = modulated
      .replace(/\bsoften\b/gi, 'dramatically soften')
      .replace(/\benhance\b/gi, 'significantly enhance')
      .replace(/\badd\b/gi, 'strongly add')
      .replace(/\bapply\b/gi, 'boldly apply')
      .replace(/\bimprove\b/gi, 'dramatically improve');

    // Increase percentages
    modulated = modulated.replace(/(\d+)%/g, (match, num) => {
      const newValue = Math.min(parseInt(num) * 1.5, 95);
      return `${Math.round(newValue)}%`;
    });

  } else if (mode === 'subtle') {
    modulated = modulated
      .replace(/\bsoften\b/gi, 'gently soften')
      .replace(/\benhance\b/gi, 'subtly enhance')
      .replace(/\badd\b/gi, 'lightly add')
      .replace(/\bapply\b/gi, 'delicately apply')
      .replace(/\bimprove\b/gi, 'gently improve');

    // Decrease percentages
    modulated = modulated.replace(/(\d+)%/g, (match, num) => {
      const newValue = Math.max(parseInt(num) * 0.5, 10);
      return `${Math.round(newValue)}%`;
    });
  }

  return modulated;
}

/**
 * DERIVATIVE CONTEXT MAPPING
 * Maps derivatives to contextual language modifiers
 */
function getDerivativeContext(derivative: string, aspect: string): string {
  const deriv = derivative.toLowerCase();

  // Vacation/Beach context
  if (deriv.includes('vacation') || deriv.includes('vacances') ||
      deriv.includes('beach') || deriv.includes('plage') ||
      deriv.includes('tropical')) {

    if (aspect === 'lighting') {
      return 'Create bright, sun-drenched vacation lighting. ';
    } else if (aspect === 'temperature') {
      return 'Use warm tropical color temperatures. ';
    } else if (aspect === 'color') {
      return 'Enhance colors to match vibrant beach scenery. ';
    }
  }

  // Professional/Studio context
  if (deriv.includes('professional') || deriv.includes('professionnel') ||
      deriv.includes('studio') || deriv.includes('linkedin')) {

    if (aspect === 'lighting') {
      return 'Apply professional studio lighting with balanced exposure. ';
    } else if (aspect === 'temperature') {
      return 'Use neutral professional color temperature. ';
    } else if (aspect === 'color') {
      return 'Maintain professional, balanced colors. ';
    }
  }

  // Night/City context
  if (deriv.includes('night') || deriv.includes('nuit') ||
      deriv.includes('city') || deriv.includes('ville')) {

    if (aspect === 'lighting') {
      return 'Create moody urban night lighting with artificial light sources. ';
    } else if (aspect === 'temperature') {
      return 'Use cool blue night-time color temperature with warm accent lights. ';
    } else if (aspect === 'color') {
      return 'Enhance urban night colors with neon and city lights. ';
    }
  }

  return '';
}

/**
 * DERIVATIVE BACKGROUND MAPPING
 * Maps derivatives to specific background descriptions
 */
function getDerivativeBackground(derivative: string): string {
  const deriv = derivative.toLowerCase();

  if (deriv.includes('vacation') || deriv.includes('vacances') ||
      deriv.includes('beach') || deriv.includes('plage')) {
    return 'a stunning tropical beach scene with ocean waves, golden sand, and palm trees under bright sunny skies';
  }

  if (deriv.includes('tropical')) {
    return 'a lush tropical paradise with vibrant vegetation and exotic flowers';
  }

  if (deriv.includes('city') || deriv.includes('ville')) {
    return 'a modern urban cityscape with buildings and street atmosphere';
  }

  if (deriv.includes('night') || deriv.includes('nuit')) {
    return 'a dramatic night scene with city lights and atmospheric nighttime ambiance';
  }

  if (deriv.includes('studio') || deriv.includes('professional') ||
      deriv.includes('professionnel')) {
    return 'a clean, professional studio background with neutral tones and professional lighting';
  }

  if (deriv.includes('forest') || deriv.includes('forêt')) {
    return 'a natural forest environment with trees and natural vegetation';
  }

  if (deriv.includes('mountain') || deriv.includes('montagne')) {
    return 'a majestic mountain landscape with peaks and alpine scenery';
  }

  return 'an improved, more attractive background setting';
}

/**
 * PARSE RANGE VALUE
 * Extracts numeric range from technical parameter strings
 * Examples: "±1.2-1.8 stops" → {min: 1.2, max: 1.8}
 *           "25-48%" → {min: 25, max: 48}
 *           "+60-80%" → {min: 60, max: 80}
 */
function parseRangeValue(value: string): { min: number; max: number } {
  // Remove units and special characters
  const cleaned = value.replace(/[^\d.±+-]/g, ' ').trim();

  // Extract numbers
  const numbers = cleaned.match(/-?\d+\.?\d*/g);

  if (!numbers || numbers.length === 0) {
    return { min: 0, max: 0 };
  }

  if (numbers.length === 1) {
    const num = parseFloat(numbers[0]);
    return { min: num, max: num };
  }

  // Handle range (take first and last number)
  const min = parseFloat(numbers[0]);
  const max = parseFloat(numbers[numbers.length - 1]);

  return { min: Math.min(min, max), max: Math.max(min, max) };
}
