import { useEffect, useState } from "react";

/** `override`, when given, wins over what was saved earlier, and is then saved in its place. */
export function usePersistedState<T>(key: string, initial: T, override?: T) {
  const [state, setState] = useState<T>(() => {
    if (override !== undefined) return override;
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // storage full or unavailable; ignore
    }
  }, [key, state]);

  return [state, setState] as const;
}
