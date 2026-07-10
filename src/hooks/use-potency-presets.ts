import { useEffect, useState, useCallback, useSyncExternalStore } from "react";

const KEY = "potency-presets-v1";

const DEFAULT_PRESETS: string[] = [
  // Decimal (X / D)
  "3X",
  "6X",
  "12X",
  "30X",
  // Centesimal (C)
  "6",
  "30",
  "200",
  "1M",
  "10M",
  "50M",
  "CM",
  // 50 Millesimal (LM / 0/)
  "0/1",
  "0/2",
  "0/3",
  "0/6",
  "0/12",
  "0/30",
];

function read(): string[] {
  if (typeof window === "undefined") return DEFAULT_PRESETS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PRESETS;
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : DEFAULT_PRESETS;
  } catch {
    return DEFAULT_PRESETS;
  }
}

let cache: string[] = typeof window === "undefined" ? DEFAULT_PRESETS : read();
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function write(next: string[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* noop */
  }
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      cache = read();
      emit();
    }
  });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return cache;
}

function getServerSnapshot() {
  return DEFAULT_PRESETS;
}

export function usePotencyPresets() {
  const presets = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (!hydrated) {
      const fresh = read();
      if (JSON.stringify(fresh) !== JSON.stringify(cache)) {
        cache = fresh;
        emit();
      }
      setHydrated(true);
    }
  }, [hydrated]);

  const add = useCallback((text: string) => {
    const t = text.trim();
    if (!t) return;
    if (cache.includes(t)) return;
    write([...cache, t]);
  }, []);

  const update = useCallback((oldText: string, newText: string) => {
    const t = newText.trim();
    if (!t) return;
    const next = cache.map((x) => (x === oldText ? t : x));
    // de-duplicate while preserving order
    const seen = new Set<string>();
    const dedup = next.filter((x) => (seen.has(x) ? false : (seen.add(x), true)));
    write(dedup);
  }, []);

  const remove = useCallback((text: string) => {
    write(cache.filter((x) => x !== text));
  }, []);

  const reset = useCallback(() => write(DEFAULT_PRESETS), []);
  const setAll = useCallback((next: string[]) => write(next), []);

  return { presets, add, update, remove, reset, setAll };
}

export { DEFAULT_PRESETS };
