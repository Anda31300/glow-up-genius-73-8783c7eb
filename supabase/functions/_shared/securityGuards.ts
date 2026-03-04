/**
 * 🔐 SECURITY GUARDS - Production-Ready Infrastructure
 *
 * Implements:
 * - Database-based Rate Limiting (horizontal scaling compatible)
 * - Request validation helpers
 * - Log sanitization utilities
 *
 * @author Claude Code (Opus 4.5)
 * @date 2025-12-18
 * @version 1.0.0 - Phase 6 Audit
 */

// ========================================
// 🚦 RATE LIMITING CONFIGURATION
// ========================================

export interface RateLimitConfig {
  /** Maximum requests allowed in the window */
  maxRequests: number;
  /** Time window in seconds */
  windowSeconds: number;
  /** Table to use for counting (e.g., 'enhancement_history') */
  tableName: string;
  /** User ID column in the table */
  userIdColumn: string;
  /** Timestamp column in the table */
  timestampColumn: string;
}

/** Default rate limit: 5 requests per minute */
export const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  maxRequests: 5,
  windowSeconds: 60,
  tableName: 'enhancement_history',
  userIdColumn: 'user_id',
  timestampColumn: 'created_at'
};

// ========================================
// 🚦 DATABASE-BASED RATE LIMITER
// ========================================

/**
 * Check if user has exceeded rate limit using database history
 *
 * This is a DISTRIBUTED rate limiter that works across multiple
 * serverless function instances (unlike in-memory Map).
 *
 * @param supabase - Supabase client instance
 * @param userId - User ID to check
 * @param config - Rate limit configuration
 * @returns Object with isAllowed boolean and remaining requests
 */
export async function checkRateLimit(
  supabase: { from: (table: string) => { select: (...args: unknown[]) => { eq: (...args: unknown[]) => { gte: (...args: unknown[]) => Promise<{ count: number | null; error: { message: string } | null }> } } } },
  userId: string,
  config: RateLimitConfig = DEFAULT_RATE_LIMIT
): Promise<{ isAllowed: boolean; remaining: number; resetInSeconds: number }> {

  const windowStart = new Date(Date.now() - config.windowSeconds * 1000).toISOString();

  try {
    // Count requests in the current time window
    const { count, error } = await supabase
      .from(config.tableName)
      .select('*', { count: 'exact', head: true })
      .eq(config.userIdColumn, userId)
      .gte(config.timestampColumn, windowStart);

    if (error) {
      // On DB error, allow request (fail-open for UX, but log)
      console.error('[RateLimit] ⚠️ DB query failed, allowing request (fail-open):', error.message);
      return { isAllowed: true, remaining: config.maxRequests, resetInSeconds: 0 };
    }

    const requestCount = count || 0;
    const remaining = Math.max(0, config.maxRequests - requestCount);
    const isAllowed = requestCount < config.maxRequests;

    // Calculate reset time (approximate, based on window)
    const resetInSeconds = isAllowed ? 0 : config.windowSeconds;

    console.log(`[RateLimit] 📊 User ${userId.substring(0, 8)}...: ${requestCount}/${config.maxRequests} requests in last ${config.windowSeconds}s (${isAllowed ? '✅ allowed' : '🚫 blocked'})`);

    return { isAllowed, remaining, resetInSeconds };

  } catch (err) {
    // On exception, allow request (fail-open)
    console.error('[RateLimit] ⚠️ Exception, allowing request (fail-open):', err);
    return { isAllowed: true, remaining: config.maxRequests, resetInSeconds: 0 };
  }
}

/**
 * Generate a 429 Too Many Requests response with proper headers
 */
export function createRateLimitResponse(
  remaining: number,
  resetInSeconds: number,
  corsHeaders: Record<string, string>
): Response {
  return new Response(
    JSON.stringify({
      error: 'Rate limit exceeded. Please wait before making more requests.',
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfter: resetInSeconds
    }),
    {
      status: 429,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
        'X-RateLimit-Remaining': remaining.toString(),
        'X-RateLimit-Reset': resetInSeconds.toString(),
        'Retry-After': resetInSeconds.toString()
      }
    }
  );
}

// ========================================
// 🧹 LOG SANITIZATION
// ========================================

/**
 * Redact sensitive data from log messages
 *
 * Removes:
 * - Base64 image data (replaced with length indicator)
 * - Email addresses (replaced with hash)
 * - User IDs beyond first 8 chars
 * - Full prompts (truncated to 100 chars)
 */
export function sanitizeForLog(data: unknown): unknown {
  if (data === null || data === undefined) return data;

  if (typeof data === 'string') {
    // Redact base64 image data
    if (data.length > 1000 && (data.includes('base64') || data.match(/^[A-Za-z0-9+/=]{100,}$/))) {
      return `[BASE64_REDACTED:${data.length}chars]`;
    }

    // Redact very long strings (likely prompts or image data)
    if (data.length > 500) {
      return data.substring(0, 100) + `...[TRUNCATED:${data.length}chars]`;
    }

    // Redact email addresses
    const emailRedacted = data.replace(/[\w.-]+@[\w.-]+\.\w+/g, '[EMAIL_REDACTED]');

    return emailRedacted;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeForLog(item));
  }

  if (typeof data === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data)) {
      // Completely redact known sensitive fields
      if (['imageBase64', 'image_base64', 'base64', 'password', 'token', 'apikey', 'api_key'].includes(key.toLowerCase())) {
        sanitized[key] = `[${key.toUpperCase()}_REDACTED]`;
      }
      // Truncate user IDs
      else if ((key === 'user_id' || key === 'userId' || key === 'id') && typeof value === 'string' && value.length > 8) {
        sanitized[key] = value.substring(0, 8) + '...';
      }
      // Recursively sanitize nested objects
      else {
        sanitized[key] = sanitizeForLog(value);
      }
    }
    return sanitized;
  }

  return data;
}

/**
 * Create a safe console.log wrapper that sanitizes sensitive data
 */
export function safeLog(prefix: string, ...args: unknown[]): void {
  const sanitizedArgs = args.map(arg => sanitizeForLog(arg));
  console.log(prefix, ...sanitizedArgs);
}

// ========================================
// ⏱️ FETCH TIMEOUT HELPER
// ========================================

/**
 * Default timeout for external API calls (90 seconds)
 * This is generous but prevents indefinite hangs
 */
export const DEFAULT_FETCH_TIMEOUT_MS = 90000;

/**
 * Create an AbortSignal with timeout for fetch calls
 *
 * Usage:
 * ```typescript
 * const response = await fetch(url, {
 *   ...options,
 *   signal: createTimeoutSignal(90000)
 * });
 * ```
 */
export function createTimeoutSignal(timeoutMs: number = DEFAULT_FETCH_TIMEOUT_MS): AbortSignal {
  return AbortSignal.timeout(timeoutMs);
}

// ========================================
// 🔒 REQUEST VALIDATION
// ========================================

/**
 * Validate that the request Content-Type header is application/json.
 *
 * Should be called for POST, PUT, and PATCH requests that expect a JSON body.
 * Skips validation for GET, OPTIONS, DELETE, and HEAD methods.
 *
 * @param req - The incoming Request object
 * @returns true if the Content-Type is acceptable, false otherwise
 */
export function validateContentType(req: Request): boolean {
  const method = req.method.toUpperCase();

  // Only enforce on methods that carry a JSON body
  if (method !== 'POST' && method !== 'PUT' && method !== 'PATCH') {
    return true;
  }

  const contentType = req.headers.get('content-type') || '';
  // Accept any Content-Type that starts with application/json
  // (e.g. "application/json", "application/json; charset=utf-8")
  return contentType.toLowerCase().startsWith('application/json');
}

/**
 * Generate a 415 Unsupported Media Type response
 */
export function createUnsupportedMediaTypeResponse(
  corsHeaders: Record<string, string>
): Response {
  return new Response(
    JSON.stringify({
      error: 'Unsupported Media Type. Content-Type must be application/json.',
      code: 'UNSUPPORTED_MEDIA_TYPE'
    }),
    {
      status: 415,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    }
  );
}

// ========================================
// 🛡️ v16.1 INPUT SANITIZATION
// ========================================

/**
 * Sanitize a filename to prevent path traversal and XSS.
 * Strips directory components, null bytes, and dangerous characters.
 */
export function sanitizeFilename(filename: string): string {
  if (!filename || typeof filename !== 'string') return 'unnamed';
  return filename
    .replace(/\0/g, '')                    // Strip null bytes
    .replace(/\.\./g, '')                  // Strip path traversal
    .replace(/[/\\]/g, '')                 // Strip directory separators
    .replace(/[<>"'`;(){}]/g, '')          // Strip XSS vectors
    .replace(/[^\w.\-_ ]/g, '_')          // Replace remaining unsafe chars
    .substring(0, 255)                     // Enforce max length
    || 'unnamed';
}

/**
 * Sanitize a user-provided string for safe use in prompts and DB storage.
 * Removes control characters and script injection attempts.
 */
export function sanitizeUserInput(input: string, maxLength = 2000): string {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Strip control chars (preserve newlines/tabs)
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')     // Strip script tags
    .replace(/javascript:/gi, '')                          // Strip JS protocol
    .replace(/on\w+\s*=/gi, '')                            // Strip event handlers
    .substring(0, maxLength)
    .trim();
}

/**
 * Validate that required authentication headers are present
 */
export function validateAuthHeaders(
  req: Request,
  supabaseServiceKey: string
): { isInternal: boolean; authToken: string | null } {
  const authHeader = req.headers.get('authorization');
  const apikeyHeader = req.headers.get('apikey');

  const isInternal = apikeyHeader === supabaseServiceKey || authHeader === `Bearer ${supabaseServiceKey}`;
  const authToken = authHeader?.replace('Bearer ', '') || null;

  return { isInternal, authToken };
}
