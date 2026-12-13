import { useCallback, useState } from 'react';

export function useLocalStorage<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T,
): { initialValue: T; save: (value: T) => void } {
  const [storageKey] = useState(key);
  const [initialValue] = useState(() => readStorage(storageKey, fallback, parse));

  const save = useCallback(
    (value: T) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(value));
      } catch {
        // Quota exceeded or storage unavailable: keep working in memory.
      }
    },
    [storageKey],
  );

  return { initialValue, save };
}

function readStorage<T>(key: string, fallback: T, parse: (raw: unknown) => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    const data: unknown = JSON.parse(raw);
    return parse(data);
  } catch {
    return fallback;
  }
}
