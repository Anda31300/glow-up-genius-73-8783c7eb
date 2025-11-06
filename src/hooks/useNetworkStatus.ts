/**
 * Hook to monitor network connectivity status
 */

import { useState, useEffect } from 'react';
import { logger } from '@/lib/logger';

export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => {
      logger.log('[Network] Connection restored');
      setIsOnline(true);
    };

    const handleOffline = () => {
      logger.warn('[Network] Connection lost');
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline };
};
