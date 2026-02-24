/**
 * Shared logger utility for Supabase Edge Functions.
 *
 * Reads LOG_LEVEL from the environment (default: 'info').
 * Provides log.debug(), log.info(), log.warn(), log.error() that
 * only emit output when the message level meets or exceeds the
 * configured threshold.
 *
 * Usage:
 *   import { log } from '../_shared/logger.ts';
 *   log.info('Server started on port', port);
 *   log.debug('Payload received', payload);   // silent when LOG_LEVEL >= 'info'
 *   log.error('Unhandled exception', err);
 *
 * In production set LOG_LEVEL=warn to suppress debug and info messages.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function getConfiguredLevel(): LogLevel {
  const raw = Deno.env.get('LOG_LEVEL')?.toLowerCase() ?? 'info';
  if (raw in LEVELS) {
    return raw as LogLevel;
  }
  // Fall back to 'info' for any unrecognised value and warn once.
  console.warn(`[LOGGER] Unknown LOG_LEVEL "${raw}", defaulting to "info".`);
  return 'info';
}

const configuredLevel: LogLevel = getConfiguredLevel();

function shouldLog(level: LogLevel): boolean {
  return LEVELS[level] >= LEVELS[configuredLevel];
}

function timestamp(): string {
  return new Date().toISOString();
}

export const log = {
  debug: (...args: unknown[]): void => {
    if (shouldLog('debug')) {
      console.log(`[${timestamp()}] [DEBUG]`, ...args);
    }
  },
  info: (...args: unknown[]): void => {
    if (shouldLog('info')) {
      console.log(`[${timestamp()}] [INFO]`, ...args);
    }
  },
  warn: (...args: unknown[]): void => {
    if (shouldLog('warn')) {
      console.warn(`[${timestamp()}] [WARN]`, ...args);
    }
  },
  error: (...args: unknown[]): void => {
    if (shouldLog('error')) {
      console.error(`[${timestamp()}] [ERROR]`, ...args);
    }
  },
};
