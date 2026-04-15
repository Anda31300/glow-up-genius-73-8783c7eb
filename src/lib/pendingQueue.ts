interface PendingHistoryItem {
  id: string;
  imageUrl: string;
  category: string;
  subCategory: string;
  score: number;
  explanation: string;
  advice: string;
  derivatives: string[];
  timestamp: string;
}

const STORAGE_KEY = 'glowrate_pending_history';

export const addPendingHistory = (item: Omit<PendingHistoryItem, 'id' | 'timestamp'>) => {
  try {
    const pending = getPendingHistory();
    const newItem: PendingHistoryItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    pending.push(newItem);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
    if (import.meta.env.DEV) console.log('[PendingQueue] Item added:', newItem.id);
    return newItem;
  } catch (e: unknown) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      console.warn('[PendingQueue] LocalStorage quota exceeded, clearing old items');
      try {
        // Try to cleanup old items and retry
        cleanupOldPending(3); // Keep only last 3 days
        const pending = getPendingHistory();
        const newItem: PendingHistoryItem = {
          ...item,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
        };
        pending.push(newItem);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
        if (import.meta.env.DEV) console.log('[PendingQueue] Item added after cleanup:', newItem.id);
        return newItem;
      } catch {
        console.error('[PendingQueue] Failed to add item even after cleanup');
        return null;
      }
    }
    console.error('[PendingQueue] Failed to add item:', e);
    return null;
  }
};

export const getPendingHistory = (): PendingHistoryItem[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('[PendingQueue] Failed to read queue:', e);
    return [];
  }
};

export const clearPendingByIds = (ids: string[]) => {
  try {
    const pending = getPendingHistory();
    const filtered = pending.filter(item => !ids.includes(item.id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    if (import.meta.env.DEV) console.log('[PendingQueue] Cleared items:', ids);
  } catch (e) {
    console.error('[PendingQueue] Failed to clear items:', e);
  }
};

export const clearAllPending = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (import.meta.env.DEV) console.log('[PendingQueue] All pending cleared');
  } catch (e) {
    console.error('[PendingQueue] Failed to clear all:', e);
  }
};

export const cleanupOldPending = (daysOld: number = 7) => {
  try {
    const pending = getPendingHistory();
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - daysOld);
    
    const filtered = pending.filter(item => {
      const itemDate = new Date(item.timestamp);
      return itemDate > cutoff;
    });
    
    const removed = pending.length - filtered.length;
    if (removed > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      if (import.meta.env.DEV) console.log(`[PendingQueue] Cleaned up ${removed} old items`);
    }
  } catch (e) {
    console.error('[PendingQueue] Failed to cleanup:', e);
  }
};

export const removeDuplicates = (dbImageUrls: string[]) => {
  try {
    const pending = getPendingHistory();
    const filtered = pending.filter(item => !dbImageUrls.includes(item.imageUrl));
    
    const removed = pending.length - filtered.length;
    if (removed > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      if (import.meta.env.DEV) console.log(`[PendingQueue] Removed ${removed} duplicates`);
    }
  } catch (e) {
    console.error('[PendingQueue] Failed to remove duplicates:', e);
  }
};
