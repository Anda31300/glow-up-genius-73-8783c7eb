/**
 * Centralized error handling utilities
 */

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

/**
 * Check if error is a payment required error (402)
 */
export function isPaymentRequired(error: any, data?: any): boolean {
  return (
    error?.status === 402 ||
    data?.status === 402 ||
    data?.code === 'LOVABLE_AI_CREDITS_EXHAUSTED' ||
    /LOVABLE_AI_CREDITS_EXHAUSTED|INSUFFICIENT_CREDITS/i.test(error?.message || '')
  );
}

/**
 * Check if error is an authentication error (401, 403)
 */
export function isAuthError(error: any): boolean {
  const status = error?.status;
  const message = error?.message || '';
  return (
    status === 401 ||
    status === 403 ||
    /Authentication failed|invalid claim|bad_jwt|missing sub claim/i.test(message)
  );
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: any): boolean {
  const message = error?.message || '';
  return (
    message.includes('NETWORK') ||
    message.includes('Failed to fetch') ||
    message.includes('UPLOAD_TIMEOUT') ||
    error?.name === 'NetworkError'
  );
}

/**
 * Check if error is a timeout error
 */
export function isTimeoutError(error: any): boolean {
  const message = error?.message || '';
  return (
    message.includes('AI_TIMEOUT') ||
    message.includes('ANALYZE_TIMEOUT') ||
    error?.name === 'TimeoutError' ||
    error?.name === 'AbortError'
  );
}

/**
 * Extract user-friendly error message
 */
export function getUserFriendlyErrorMessage(error: any, language: 'en' | 'fr' = 'fr'): string {
  if (isPaymentRequired(error)) {
    return language === 'fr'
      ? 'Crédits insuffisants pour cette opération'
      : 'Insufficient credits for this operation';
  }

  if (isAuthError(error)) {
    return language === 'fr'
      ? 'Session expirée, veuillez vous reconnecter'
      : 'Session expired, please sign in again';
  }

  if (isNetworkError(error)) {
    return language === 'fr'
      ? 'Problème de connexion réseau'
      : 'Network connection problem';
  }

  if (isTimeoutError(error)) {
    return language === 'fr'
      ? 'L\'opération a pris trop de temps'
      : 'Operation took too long';
  }

  // Generic error
  return language === 'fr'
    ? error?.message || 'Une erreur s\'est produite'
    : error?.message || 'An error occurred';
}

/**
 * Safe localStorage operations with error handling
 */
export const safeLocalStorage = {
  getItem: (key: string, defaultValue: any = null): any => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`[SafeStorage] Failed to get item "${key}":`, error);
      return defaultValue;
    }
  },

  setItem: (key: string, value: any): boolean => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn(`[SafeStorage] LocalStorage quota exceeded for "${key}"`);
        // Try to clear old data and retry
        try {
          localStorage.removeItem(key);
          localStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch {
          console.error(`[SafeStorage] Failed to write "${key}" after clearing`);
          return false;
        }
      }
      console.error(`[SafeStorage] Failed to set item "${key}":`, error);
      return false;
    }
  },

  removeItem: (key: string): boolean => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`[SafeStorage] Failed to remove item "${key}":`, error);
      return false;
    }
  },

  clear: (): boolean => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('[SafeStorage] Failed to clear localStorage:', error);
      return false;
    }
  }
};
