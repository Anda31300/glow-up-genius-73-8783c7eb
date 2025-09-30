import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useBackendStatus = () => {
  const [backendUp, setBackendUp] = useState(true);
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const checkStatus = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const { error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1)
        .abortSignal(controller.signal);

      clearTimeout(timeoutId);
      
      const isUp = !error;
      setBackendUp(isUp);
      setLastCheck(new Date());
      return isUp;
    } catch (e) {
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
