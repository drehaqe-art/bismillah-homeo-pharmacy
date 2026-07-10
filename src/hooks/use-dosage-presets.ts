import { useEffect, useState, useCallback, useSyncExternalStore } from "react";

const KEY = "dosage-presets-v1";

const DEFAULT_PRESETS: string[] = [
  "সকাল-বিকাল ২ ফোঁটা করে, খালি পেটে",
  "দিনে ৩ বার, ৪ ফোঁটা করে আধা কাপ পানিতে",
  "রাতে ঘুমানোর আগে ১ ডোজ",
  "সপ্তাহে ১ ডোজ — রবিবার সকালে",
  "প্রয়োজনে প্রতি ২ ঘণ্টা পরপর ১ ডোজ",
  "খাবারের ৩০ মিনিট আগে ২ ফোঁটা",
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

// Simple in-memory store synced across all hook instances + tabs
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

export function useDosagePresets() {
  const presets = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Re-read from storage on first client mount (in case it changed before mount)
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

  const remove = useCallback((text: string) => {
    write(cache.filter((x) => x !== text));
  }, []);

  const reset = useCallback(() => write(DEFAULT_PRESETS), []);
  const setAll = useCallback((next: string[]) => write(next), []);

  return { presets, add, remove, reset, setAll };
}

export { DEFAULT_PRESETS };
