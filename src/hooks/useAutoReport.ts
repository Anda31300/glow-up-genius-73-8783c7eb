/**
 * Phase 7: Nexus Oracle — Auto-Report Hook
 *
 * Silent error reporting to the Nexus Oracle pipeline.
 * Used by GlobalErrorBoundary and analysis/generation hooks.
 * Inserts auto_flagged feedback + triggers Telegram notification.
 */

import { useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/logger";

/** Minimum interval between auto-reports (ms) to prevent spam */
const THROTTLE_MS = 30_000;

interface AutoReportPayload {
  source: string;
  errorMessage: string;
  errorStack?: string;
  componentStack?: string;
  context?: Record<string, unknown>;
}

/**
 * Captures the current frontend context snapshot for debugging.
 * No Zustand — uses document/URL/localStorage state.
 */
function captureContextSnapshot(): Record<string, unknown> {
  try {
    return {
      url: window.location.href,
      pathname: window.location.pathname,
      theme: document.documentElement.className,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      userAgent: navigator.userAgent.slice(0, 200),
      timestamp: new Date().toISOString(),
      localStorage_language: localStorage.getItem('preferred-language') ?? 'unknown',
      localStorage_theme: localStorage.getItem('theme') ?? 'unknown',
    };
  } catch {
    return { captureError: 'Failed to capture context' };
  }
}

export function useAutoReport() {
  const lastReportRef = useRef<number>(0);

  const reportError = useCallback(async (payload: AutoReportPayload): Promise<boolean> => {
    // Throttle: skip if reported recently
    const now = Date.now();
    if (now - lastReportRef.current < THROTTLE_MS) {
      logger.warn('[useAutoReport] Throttled — skipping duplicate report');
      return false;
    }
    lastReportRef.current = now;

    try {
      const { data: { session } } = await supabase.auth.getSession();

      const contextSnapshot = captureContextSnapshot();
      const description = `[AUTO-FE] ${payload.source}: ${payload.errorMessage}`;

      // Insert into user_feedback with auto_flagged: true
      const insertData: Record<string, unknown> = {
        user_id: session?.user?.id ?? null,
        feedback_type: 'bug',
        bug_category: 'other',
        description: description.slice(0, 2000),
        sse_request_body: {
          ...payload.context,
          _frontend_snapshot: contextSnapshot,
          _error_stack: payload.errorStack?.slice(0, 2000),
          _component_stack: payload.componentStack?.slice(0, 2000),
        },
        auto_flagged: true,
        status: 'pending',
      };

      const { data: fbRecord, error: insertErr } = await (supabase as unknown as {
        from: (table: string) => {
          insert: (data: Record<string, unknown>) => {
            select: (cols: string) => {
              single: () => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
            };
          };
        };
      }).from('user_feedback').insert(insertData).select('id').single();

      if (insertErr) {
        logger.error('[useAutoReport] Insert failed:', insertErr);
        return false;
      }

      // Trigger Telegram notification (non-blocking)
      if (fbRecord?.id) {
        supabase.functions.invoke('telegram-handler', {
          body: {
            action: 'notify',
            feedbackId: fbRecord.id,
            feedbackType: 'bug',
            bugCategory: 'other',
            description,
            variantScores: null,
            sseRequestBody: payload.context ?? {},
          },
        }).catch((err: unknown) => logger.warn('[useAutoReport] Telegram notify failed:', err));
      }

      logger.log('[useAutoReport] Error reported successfully:', fbRecord?.id);
      return true;
    } catch (err) {
      logger.error('[useAutoReport] Failed (non-blocking):', err);
      return false;
    }
  }, []);

  return { reportError };
}

/**
 * Standalone auto-report function for class components (GlobalErrorBoundary).
 * Same logic as the hook but callable without React hooks context.
 */
export async function autoReportError(payload: AutoReportPayload): Promise<boolean> {
  try {
    const { data: { session } } = await supabase.auth.getSession();

    const contextSnapshot = captureContextSnapshot();
    const description = `[AUTO-FE] ${payload.source}: ${payload.errorMessage}`;

    const insertData: Record<string, unknown> = {
      user_id: session?.user?.id ?? null,
      feedback_type: 'bug',
      bug_category: 'other',
      description: description.slice(0, 2000),
      sse_request_body: {
        ...payload.context,
        _frontend_snapshot: contextSnapshot,
        _error_stack: payload.errorStack?.slice(0, 2000),
        _component_stack: payload.componentStack?.slice(0, 2000),
      },
      auto_flagged: true,
      status: 'pending',
    };

    const { data: fbRecord, error: insertErr } = await (supabase as unknown as {
      from: (table: string) => {
        insert: (data: Record<string, unknown>) => {
          select: (cols: string) => {
            single: () => Promise<{ data: { id: string } | null; error: { message: string } | null }>;
          };
        };
      };
    }).from('user_feedback').insert(insertData).select('id').single();

    if (insertErr) {
      logger.error('[autoReportError] Insert failed:', insertErr);
      return false;
    }

    if (fbRecord?.id) {
      supabase.functions.invoke('telegram-handler', {
        body: {
          action: 'notify',
          feedbackId: fbRecord.id,
          feedbackType: 'bug',
          bugCategory: 'other',
          description,
          variantScores: null,
          sseRequestBody: payload.context ?? {},
        },
      }).catch((err: unknown) => logger.warn('[autoReportError] Telegram notify failed:', err));
    }

    return true;
  } catch (err) {
    logger.error('[autoReportError] Failed (non-blocking):', err);
    return false;
  }
}
