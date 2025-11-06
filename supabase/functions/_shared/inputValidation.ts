/**
 * Input Validation Utilities
 * Centralized validation for all edge functions
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitized?: any;
}

/**
 * Validate category input
 */
export function validateCategory(category: unknown): ValidationResult {
  if (!category || typeof category !== 'string') {
    return { valid: false, error: 'Category must be a non-empty string' };
  }

  const validCategories = [
    'Selfie',
    'Nature',
    'Product',
    'Food',
    'Architecture',
    'Abstract',
    'Animals',
  ];

  if (!validCategories.includes(category)) {
    return {
      valid: false,
      error: `Invalid category. Must be one of: ${validCategories.join(', ')}`,
    };
  }

  return { valid: true, sanitized: category };
}

/**
 * Validate subcategory input
 */
export function validateSubCategory(subCategory: unknown): ValidationResult {
  if (!subCategory || typeof subCategory !== 'string') {
    return { valid: false, error: 'SubCategory must be a non-empty string' };
  }

  // Basic length check
  if (subCategory.length < 2 || subCategory.length > 100) {
    return {
      valid: false,
      error: 'SubCategory must be between 2 and 100 characters',
    };
  }

  // Sanitize: trim and remove potentially dangerous characters
  const sanitized = subCategory.trim().replace(/[<>'"]/g, '');

  return { valid: true, sanitized };
}

/**
 * Validate derivatives array
 */
export function validateDerivatives(derivatives: unknown): ValidationResult {
  if (!derivatives) {
    return { valid: true, sanitized: [] };
  }

  if (!Array.isArray(derivatives)) {
    return { valid: false, error: 'Derivatives must be an array' };
  }

  if (derivatives.length > 10) {
    return { valid: false, error: 'Too many derivatives (max 10)' };
  }

  const sanitized = derivatives
    .filter((d) => typeof d === 'string')
    .map((d) => d.trim().substring(0, 200))
    .filter((d) => d.length > 0);

  return { valid: true, sanitized };
}

/**
 * Validate iteration count
 */
export function validateIterationCount(iterationCount: unknown): ValidationResult {
  if (iterationCount === undefined || iterationCount === null) {
    return { valid: true, sanitized: 0 };
  }

  if (
    typeof iterationCount !== 'number' ||
    !Number.isInteger(iterationCount) ||
    iterationCount < 0 ||
    iterationCount > 2
  ) {
    return {
      valid: false,
      error: 'IterationCount must be an integer between 0 and 2',
    };
  }

  return { valid: true, sanitized: iterationCount };
}

/**
 * Validate enhancement mode
 */
export function validateEnhancementMode(mode: unknown): ValidationResult {
  if (!mode) {
    return { valid: true, sanitized: 'balanced' };
  }

  if (typeof mode !== 'string') {
    return { valid: false, error: 'Enhancement mode must be a string' };
  }

  const validModes = ['auto', 'subtle', 'balanced', 'intense'];

  if (!validModes.includes(mode)) {
    return {
      valid: false,
      error: `Invalid mode. Must be one of: ${validModes.join(', ')}`,
    };
  }

  return { valid: true, sanitized: mode };
}

/**
 * Validate scoring mode
 */
export function validateScoringMode(mode: unknown): ValidationResult {
  if (!mode) {
    return { valid: true, sanitized: 'faithful' };
  }

  if (typeof mode !== 'string') {
    return { valid: false, error: 'Scoring mode must be a string' };
  }

  const validModes = ['faithful', 'creative', 'aesthetic'];

  if (!validModes.includes(mode)) {
    return {
      valid: false,
      error: `Invalid scoring mode. Must be one of: ${validModes.join(', ')}`,
    };
  }

  return { valid: true, sanitized: mode };
}

/**
 * Validate language code
 */
export function validateLanguage(language: unknown): ValidationResult {
  if (!language) {
    return { valid: true, sanitized: 'en' };
  }

  if (typeof language !== 'string') {
    return { valid: false, error: 'Language must be a string' };
  }

  const validLanguages = ['en', 'fr', 'es', 'de', 'it', 'pt', 'ja', 'zh'];

  if (!validLanguages.includes(language)) {
    return {
      valid: false,
      error: `Invalid language. Must be one of: ${validLanguages.join(', ')}`,
    };
  }

  return { valid: true, sanitized: language };
}

/**
 * Validate credit amount
 */
export function validateCreditAmount(amount: unknown): ValidationResult {
  if (amount === undefined || amount === null) {
    return { valid: false, error: 'Amount is required' };
  }

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    amount > 1000 ||
    !Number.isInteger(amount)
  ) {
    return {
      valid: false,
      error: 'Amount must be a positive integer between 1 and 1000',
    };
  }

  return { valid: true, sanitized: amount };
}

/**
 * Sanitize text input to prevent injection attacks
 */
export function sanitizeText(text: unknown): string {
  if (!text || typeof text !== 'string') {
    return '';
  }

  return text
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .substring(0, 10000); // Limit length
}

/**
 * Validate and sanitize object with multiple fields
 */
export function validateRequestBody<T extends Record<string, any>>(
  body: T,
  validations: Record<keyof T, (value: any) => ValidationResult>
): { valid: boolean; errors: string[]; sanitized: Partial<T> } {
  const errors: string[] = [];
  const sanitized: Partial<T> = {};

  for (const [key, validator] of Object.entries(validations)) {
    const result = validator(body[key]);

    if (!result.valid) {
      errors.push(`${key}: ${result.error}`);
    } else if (result.sanitized !== undefined) {
      sanitized[key as keyof T] = result.sanitized;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    sanitized,
  };
}
