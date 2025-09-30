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
    console.log('[PendingQueue] Item added:', newItem.id);
    return newItem;
  } catch (e) {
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
    console.log('[PendingQueue] Cleared items:', ids);
  } catch (e) {
    console.error('[PendingQueue] Failed to clear items:', e);
  }
};

export const clearAllPending = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    console.log('[PendingQueue] All pending cleared');
  } catch (e) {
    console.error('[PendingQueue] Failed to clear all:', e);
  }
};
