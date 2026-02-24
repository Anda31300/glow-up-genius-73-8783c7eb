import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface HistoryPollingResult {
  enhanced_url: string | null;
  score_enhanced: number | null;
  isComplete: boolean;
  isError: boolean;
}

/**
 * Poll history table until enhanced_url is available
 * @param historyId - ID of the history record to poll
 * @param enabled - Whether polling is enabled
 * @param maxAttempts - Maximum number of polling attempts (default: 60 = 2 minutes)
 * @param interval - Polling interval in ms (default: 2000 = 2s)
 */
export function useHistoryPolling(
  historyId: string | null,
  enabled: boolean = false,
  maxAttempts: number = 60,
  interval: number = 2000
): HistoryPollingResult {
  const [enhanced_url, setEnhancedUrl] = useState<string | null>(null);
  const [score_enhanced, setScoreEnhanced] = useState<number | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!enabled || !historyId) return;

    let attempts = 0;
    let timeoutId: NodeJS.Timeout;

    const pollHistory = async () => {
      attempts++;

      try {
        const { data, error } = await supabase
          .from('history')
          .select('enhanced_url, score_enhanced')
          .eq('id', historyId)
          .single();

        if (error) {
          console.error('[useHistoryPolling] Error:', error);
          if (attempts >= maxAttempts) {
            setIsError(true);
            return;
          }
        }

        if (data?.enhanced_url) {
          // Success! Image is ready
          console.log('[useHistoryPolling] ✅ Image ready:', data.enhanced_url);
          setEnhancedUrl(data.enhanced_url);
          setScoreEnhanced(data.score_enhanced);
          setIsComplete(true);
          return;
        }

        // K-08: Exponential backoff — 500ms, 1s, 2s, 5s, 10s
        const backoffIntervals = [500, 1000, 2000, 5000, 10000];
        const nextInterval = backoffIntervals[Math.min(attempts - 1, backoffIntervals.length - 1)];

        // Continue polling if not complete and attempts remaining
        if (attempts < maxAttempts) {
          timeoutId = setTimeout(pollHistory, nextInterval);
        } else {
          console.error('[useHistoryPolling] Max attempts reached');
          setIsError(true);
        }
      } catch (err) {
        console.error('[useHistoryPolling] Exception:', err);
        if (attempts < maxAttempts) {
          const backoff = [500, 1000, 2000, 5000, 10000];
          timeoutId = setTimeout(pollHistory, backoff[Math.min(attempts - 1, backoff.length - 1)]);
        } else {
          setIsError(true);
        }
      }
    };

    // Start polling
    pollHistory();

    // Cleanup
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [enabled, historyId, maxAttempts, interval]);

  return { enhanced_url, score_enhanced, isComplete, isError };
}
