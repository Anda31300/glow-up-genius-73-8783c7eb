import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useBackendStatus = () => {
  const [backendUp, setBackendUp] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const checkStatus = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // Increased to 5s

      const { error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1)
        .abortSignal(controller.signal);

      clearTimeout(timeoutId);
      
      const isUp = !error;
      setBackendUp(isUp);
      setLastCheck(new Date());
      
      if (!isUp) {
        console.log('[Backend] Status check failed, error:', error);
      }
      
      return isUp;
    } catch (e) {
      // Don't mark as down for abort errors (could be timeout or cancelled request)
      if (e instanceof Error && e.name === 'AbortError') {
        console.log('[Backend] Check aborted/timeout, keeping current status');
        return backendUp; // Keep current status instead of marking as down
      }
      
      console.warn('[Backend] Connection check failed:', e);
      setBackendUp(false);
      setLastCheck(new Date());
      return false;
    }
  };

  useEffect(() => {
    checkStatus();

    // Check every 30s if backend is down, every 5min if up
    const interval = setInterval(() => {
      checkStatus();
    }, backendUp ? 300000 : 30000);

    return () => clearInterval(interval);
  }, [backendUp]);

  return { backendUp, lastCheck, checkStatus };
};
