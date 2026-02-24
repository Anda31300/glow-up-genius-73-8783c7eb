/**
 * Error Mapper — Maps backend error codes to i18n translation keys
 *
 * Backend sends structured error codes (e.g., INSUFFICIENT_CREDITS).
 * This mapper converts them to translation keys for user-facing messages.
 */

const ERROR_CODE_MAP: Record<string, string> = {
  // Credit errors
  INSUFFICIENT_CREDITS: 'upload.errors.insufficientCredits',
  CREDITS_DEDUCTION_FAILED: 'upload.errors.insufficientCredits',

  // Auth errors
  UNAUTHORIZED: 'upload.errors.signInRequired',
  SESSION_EXPIRED: 'upload.errors.sessionExpired',
  FORBIDDEN: 'upload.errors.signInRequired',

  // Rate limiting
  RATE_LIMIT_EXCEEDED: 'errors.rateLimitExceeded',
  TOO_MANY_REQUESTS: 'errors.rateLimitExceeded',

  // Analysis errors
  ANALYSIS_FAILED: 'upload.errors.analysisFailed',
  GEMINI_UNAVAILABLE: 'errors.aiUnavailable',
  CIRCUIT_BREAKER_OPEN: 'errors.aiUnavailable',

  // Network/timeout
  TIMEOUT: 'upload.errors.timeout',
  NETWORK_ERROR: 'upload.errors.network',
  FETCH_FAILED: 'upload.errors.network',

  // Image errors
  IMAGE_TOO_LARGE: 'errors.imageTooLarge',
  INVALID_IMAGE: 'errors.invalidImage',
  UNSUPPORTED_FORMAT: 'errors.unsupportedFormat',

  // Enhancement errors
  ENHANCEMENT_FAILED: 'errors.enhancementFailed',
  GENERATION_TIMEOUT: 'upload.errors.timeout',
  SSE_CONNECTION_LOST: 'errors.connectionLost',
};

/**
 * Map a backend error to a translation key.
 * Falls back to a generic error key if the code is unknown.
 */
export function mapErrorToKey(errorCode: string | undefined | null): string {
  if (!errorCode) return 'common.error';

  // Try exact match first
  const exactMatch = ERROR_CODE_MAP[errorCode.toUpperCase()];
  if (exactMatch) return exactMatch;

  // Try partial match (e.g., "insufficient_credits" matches INSUFFICIENT_CREDITS)
  const normalized = errorCode.toUpperCase().replace(/[^A-Z_]/g, '');
  const partialMatch = ERROR_CODE_MAP[normalized];
  if (partialMatch) return partialMatch;

  return 'common.error';
}

/**
 * Extract error code from various backend response shapes.
 */
export function extractErrorCode(error: unknown): string | null {
  if (!error) return null;

  // String error
  if (typeof error === 'string') return error;

  // Object with code property
  if (typeof error === 'object' && error !== null) {
    const obj = error as Record<string, unknown>;
    if (typeof obj.code === 'string') return obj.code;
    if (typeof obj.error_code === 'string') return obj.error_code;
    if (typeof obj.status === 'number') {
      if (obj.status === 401) return 'UNAUTHORIZED';
      if (obj.status === 403) return 'FORBIDDEN';
      if (obj.status === 429) return 'TOO_MANY_REQUESTS';
      if (obj.status === 408) return 'TIMEOUT';
    }
    if (typeof obj.message === 'string') {
      // Try to extract known patterns from message
      if (obj.message.includes('INSUFFICIENT_CREDITS')) return 'INSUFFICIENT_CREDITS';
      if (obj.message.includes('rate limit')) return 'RATE_LIMIT_EXCEEDED';
      if (obj.message.includes('timeout')) return 'TIMEOUT';
    }
  }

  return null;
}
