/**
 * Centralized API client for Supabase functions
 */

import { supabase } from '@/integrations/supabase/client';
import { logger } from './logger';
import { withRetry } from './retry';

export interface ApiClientOptions {
  retry?: boolean;
  maxRetries?: number;
  timeout?: number;
}

class ApiClient {
  /**
   * Invoke a Supabase Edge Function with automatic retry and error logging
   */
  async invoke<T = unknown>(
    functionName: string,
    body: unknown,
    options: ApiClientOptions = {}
  ): Promise<{ data: T | null; error: unknown }> {
    const {
      retry = false,
      maxRetries = 3,
      timeout
    } = options;

    const invokeFunction = async () => {
      try {
        logger.log(`[API] Invoking ${functionName}`, { body });

        const startTime = Date.now();

        let result;
        if (timeout) {
          // Create timeout promise
          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), timeout)
          );

          // Race between function call and timeout
          result = await Promise.race([
            supabase.functions.invoke(functionName, { body }),
            timeoutPromise
          ]);
        } else {
          result = await supabase.functions.invoke(functionName, { body });
        }

        const duration = Date.now() - startTime;
        logger.performance(`${functionName}`, duration);

        const { data, error } = result as { data: T | null; error: unknown };

        if (error) {
          this.logError(functionName, error, body);
          return { data: null, error };
        }

        logger.log(`[API] ${functionName} succeeded`, { data });
        return { data, error: null };
      } catch (err: unknown) {
        this.logError(functionName, err, body);
        return { data: null, error: err };
      }
    };

    if (retry) {
      return withRetry(invokeFunction, {
        maxRetries,
        onRetry: (attempt, error) => {
          logger.warn(`[API] Retrying ${functionName} (attempt ${attempt})`, { error });
        }
      });
    }

    return invokeFunction();
  }

  /**
   * Log API errors
   */
  private logError(functionName: string, error: unknown, requestBody?: unknown) {
    logger.error(`[API] ${functionName} failed`, error, { requestBody });

    // TODO: Send to error tracking service
    // if (import.meta.env.PROD) {
    //   errorTrackingService.captureException(error, {
    //     tags: { function: functionName },
    //     extra: { requestBody }
    //   });
    // }
  }
}

export const apiClient = new ApiClient();
