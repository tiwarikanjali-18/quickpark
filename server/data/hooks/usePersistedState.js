// Create this as a separate file: src/hooks/usePersistedState.js
import { useState, useEffect } from 'react';

export const usePersistedState = (key, defaultValue) => {
  const [state, setState] = useState(() => {
    try {
      const persistedState = localStorage.getItem(key);
      return persistedState ? JSON.parse(persistedState) : defaultValue;
    } catch (error) {
      console.error(`Error loading persisted state for ${key}:`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      if (state === null || state === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(state));
      }
    } catch (error) {
      console.error(`Error persisting state for ${key}:`, error);
    }
  }, [key, state]);

  return [state, setState];
};
