import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export type RepertoryTuning = {
  strongBase: number;      // base points per strong keyword
  strongLenBonus: number;  // max bonus added from keyword length
  weakPoints: number;      // points per weak keyword
  minStrong: number;       // required strong matches (OR path)
  minWeak: number;         // required weak matches (alternate path)
  maxResults: number;      // cap on rubrics per disease
  bnStrongLen: number;     // Bengali length ≥ this ⇒ strong
  enStrongLen: number;     // English length ≥ this ⇒ strong
};

export const DEFAULT_TUNING: RepertoryTuning = {
  strongBase: 3,
  strongLenBonus: 3,
  weakPoints: 1,
  minStrong: 1,
  minWeak: 2,
  maxResults: 80,
  bnStrongLen: 5,
  enStrongLen: 7,
};

const KEY = "repertory-tuning-v1";

function read(): RepertoryTuning {
  if (typeof window === "undefined") return DEFAULT_TUNING;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_TUNING;
    const obj = JSON.parse(raw);
    return { ...DEFAULT_TUNING, ...obj };
  } catch {
    return DEFAULT_TUNING;
  }
}

let cache: RepertoryTuning = typeof window === "undefined" ? DEFAULT_TUNING : read();
const listeners = new Set<() => void>();
const emit = () => { for (const l of listeners) l(); };

function write(next: RepertoryTuning) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* noop */ }
  emit();
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) { cache = read(); emit(); }
  });
}

const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb); };
const getSnapshot = () => cache;
const getServerSnapshot = () => DEFAULT_TUNING;

export function getRepertoryTuning(): RepertoryTuning {
  return cache;
}

export function useRepertoryTuning() {
  const tuning = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (!hydrated) {
      const fresh = read();
      if (JSON.stringify(fresh) !== JSON.stringify(cache)) { cache = fresh; emit(); }
      setHydrated(true);
    }
  }, [hydrated]);

  const update = useCallback((patch: Partial<RepertoryTuning>) => {
    write({ ...cache, ...patch });
  }, []);
  const reset = useCallback(() => write(DEFAULT_TUNING), []);

  return { tuning, update, reset };
}
