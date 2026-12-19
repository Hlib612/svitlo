import { useEffect, useState } from 'react';

export function useLocalStorage<T>(
  key: string,
  initial: T,
  validate?: (value: unknown) => boolean
) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initial;
      const parsed = JSON.parse(raw);
      return !validate || validate(parsed) ? (parsed as T) : initial;
    } catch {
   
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
   
    }
  }, [key, value]);

  return [value, setValue] as const;
}