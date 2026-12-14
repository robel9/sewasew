"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Browser-only storage. "No database for now": every account, order and
// design request lives in this browser's localStorage. Writes happen
// synchronously in the setter, so data survives an immediate page redirect
// (checkout → payment page), and other open tabs pick changes up.
export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const ref = useRef<T>(initial);
  const initialRef = useRef(initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as T;
        ref.current = parsed;
        setValue(parsed);
      }
    } catch {}
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      try {
        const next = e.newValue ? (JSON.parse(e.newValue) as T) : initialRef.current;
        ref.current = next;
        setValue(next);
      } catch {}
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  const set = useCallback(
    (u: T | ((prev: T) => T)) => {
      const next = typeof u === "function" ? (u as (p: T) => T)(ref.current) : u;
      ref.current = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {}
      setValue(next);
    },
    [key]
  );

  return [value, set, ready] as const;
}
