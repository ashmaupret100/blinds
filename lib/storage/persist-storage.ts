import { createJSONStorage, type StateStorage } from "zustand/middleware";

/**
 * localStorage wrapper used by the persisted stores. Swallows quota /
 * privacy-mode errors so the app keeps working in memory. Replace with an
 * API-backed StateStorage when a backend exists.
 */
const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch (err) {
      console.warn(`Could not persist "${name}"`, err);
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

export const persistStorage = createJSONStorage(() => safeLocalStorage);
