/**
 * 3.20: useState wrapper with sessionStorage persistence.
 * State survives page refresh but clears on tab close.
 */
import { useState, useCallback } from 'react';

export function useSessionState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const [state, setStateRaw] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const stored = sessionStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStateRaw((prev) => {
        const next = typeof value === 'function' ? (value as (prev: T) => T)(prev) : value;
        try {
          sessionStorage.setItem(key, JSON.stringify(next));
        } catch {
          // sessionStorage full or unavailable — silent fail
        }
        return next;
      });
    },
    [key]
  );

  const clear = useCallback(() => {
    sessionStorage.removeItem(key);
    setStateRaw(initialValue);
  }, [key, initialValue]);

  return [state, setState, clear];
}
