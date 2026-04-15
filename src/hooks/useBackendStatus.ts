import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useBackendStatus = () => {
  const [backendUp, setBackendUp] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date>(new Date());
  const [isChecking, setIsChecking] = useState(false);

  const checkStatus = async () => {
    if (isChecking) return backendUp;
    
    setIsChecking(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const { error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1)
        .abortSignal(controller.signal);

      clearTimeout(timeoutId);
      
      const isUp = !error;
      setBackendUp(isUp);
      setLastCheck(new Date());
      
      if (import.meta.env.DEV) {
        if (!isUp) {
          console.log('[Backend] Status check failed, error:', error);
        } else {
          console.log('[Backend] Status OK');
        }
      }
      
      return isUp;
    } catch (e) {
      console.warn('[Backend] Connection check error:', e);
      // Only mark as down for real connection errors, not timeouts
      if (!(e instanceof Error && e.name === 'AbortError')) {
        setBackendUp(false);
        setLastCheck(new Date());
        return false;
      }
      return backendUp;
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkStatus();

    // Check every 30s
    const interval = setInterval(() => {
      checkStatus();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return { backendUp, lastCheck, checkStatus };
};
