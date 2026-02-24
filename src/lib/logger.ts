/**
 * Centralized logging utility
 * Prevents console statements in production and provides error tracking integration point
 */

import * as Sentry from '@sentry/react';

const isDevelopment = import.meta.env.DEV;

interface LogContext {
  [key: string]: unknown;
}

export const logger = {
  /**
   * Log informational messages (only in development)
   */
  log: (message: string, context?: LogContext) => {
    if (isDevelopment) {
      if (context) {
        console.log(message, context);
      } else {
        console.log(message);
      }
    }
  },

  /**
   * Log errors (always logged, can be sent to error tracking service)
   */
  error: (message: string, error?: unknown, context?: LogContext) => {
    // Always log errors to console in development
    if (isDevelopment) {
      console.error(message, error, context);
    }

    if (error instanceof Error) {
      Sentry.captureException(error, { extra: { message, ...context } });
    } else if (error) {
      Sentry.captureMessage(message, { level: 'error', extra: { error, ...context } });
    }
  },

  /**
   * Log warnings (only in development)
   */
  warn: (message: string, context?: LogContext) => {
    if (isDevelopment) {
      if (context) {
        console.warn(message, context);
      } else {
        console.warn(message);
      }
    }
  },

  /**
   * Log debug information (only in development)
   */
  debug: (message: string, context?: LogContext) => {
    if (isDevelopment) {
      if (context) {
        console.debug(message, context);
      } else {
        console.debug(message);
      }
    }
  },

  /**
   * Log performance metrics
   */
  performance: (label: string, duration: number, context?: LogContext) => {
    if (isDevelopment) {
      console.log(`⏱️ [Performance] ${label}: ${duration.toFixed(2)}ms`, context);
    }

    Sentry.addBreadcrumb({ category: 'performance', message: label, data: { duration, ...context }, level: 'info' });
  }
};
