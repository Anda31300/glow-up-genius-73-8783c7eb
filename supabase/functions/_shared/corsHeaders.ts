/**
 * CORS Headers Configuration
 *
 * Security: In production, restrict to specific domains only
 * Never use wildcard (*) in production environments
 */

// Get allowed origins from environment or use safe defaults
const getAllowedOrigins = (): string[] => {
  const envOrigins = Deno.env.get('ALLOWED_ORIGINS');

  if (envOrigins) {
    return envOrigins.split(',').map(o => o.trim());
  }

  // Default safe origins (localhost for development)
  return [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000'
  ];
};

/**
 * Get CORS headers based on request origin
 * Only allows whitelisted origins in production
 */
export const getCorsHeaders = (request?: Request): Record<string, string> => {
  const isDevelopment = Deno.env.get('ENVIRONMENT') !== 'production';

  const CSP_HEADER = "default-src 'self'; img-src 'self' data: blob: https:; script-src 'self'; style-src 'self' 'unsafe-inline'";

  // In development, allow all origins for easier testing
  if (isDevelopment) {
    return {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
      'Content-Security-Policy': CSP_HEADER,
    };
  }

  // In production, validate origin
  const allowedOrigins = getAllowedOrigins();
  const origin = request?.headers.get('origin') || '';

  const isAllowed = allowedOrigins.some(allowed =>
    origin === allowed || origin.endsWith(allowed)
  );

  if (isAllowed) {
    return {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
      'Access-Control-Allow-Credentials': 'true',
      'Content-Security-Policy': CSP_HEADER,
    };
  }

  // Return restrictive headers for unauthorized origins
  return {
    'Access-Control-Allow-Origin': allowedOrigins[0] || 'null',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Content-Security-Policy': CSP_HEADER,
  };
};

/**
 * Legacy export for backward compatibility
 * @deprecated Use getCorsHeaders() instead
 */
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
