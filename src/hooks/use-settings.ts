import { useEffect, useState, useCallback } from "react";

export type Theme = "light" | "dark" | "system";
export type AccentColor = "teal" | "blue" | "green" | "purple" | "rose";
export type FontFamily =
  | "noto-sans" | "hind-siliguri" | "anek" | "tiro" | "baloo" | "mina" | "atma" | "galada" | "noto-serif"
  | "kalpurush" | "solaimanlipi" | "siyamrupali" | "nikosh" | "mukti" | "adorsholipi"
  | "charu-chandan" | "charu-chandan-3d" | "charu-chandan-hard" | "charukola-ultra-light"
  | "apona-lohit" | "vrinda" | "bensen" | "bensen-handwriting"
  | "bangla" | "ekushey-lohit" | "lohit-bengali";

export interface ProfileInfo {
  name: string;
  degree: string;
  regNo: string;
  phone: string;
  email: string;
  whatsapp: string;
  facebook: string;
  website: string;
  photoDataUrl: string;
}



export interface ClinicInfo {
  name: string;
  address: string;
  phone: string;
  regNo: string;
}

export type Language = "bn" | "en";

export interface AppSettings {
  theme: Theme;
  accent: AccentColor;
  fontScale: number; // 0.85 - 1.25
  fontFamily: FontFamily;
  language: Language;
  profile: ProfileInfo;
  clinic: ClinicInfo;
}

const KEY = "homeo:settings:v1";

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  accent: "teal",
  fontScale: 1,
  fontFamily: "noto-sans",
  language: "bn",
  profile: { name: "", degree: "", regNo: "", phone: "", email: "", whatsapp: "", facebook: "", website: "", photoDataUrl: "" },
  clinic: { name: "", address: "", phone: "", regNo: "" },
};

export const LANGUAGE_PRESETS: Record<Language, { label: string; flag: string }> = {
  bn: { label: "বাংলা", flag: "🇧🇩" },
  en: { label: "English", flag: "🇬🇧" },
};

export const FONT_PRESETS: Record<FontFamily, { label: string; stack: string }> = {
  "noto-sans":     { label: "নোটো স্যান্স (ডিফল্ট)", stack: '"Inter", "Noto Sans Bengali", system-ui, sans-serif' },
  "hind-siliguri": { label: "হিন্দ শিলিগুড়ি — পরিচ্ছন্ন",  stack: '"Inter", "Hind Siliguri", system-ui, sans-serif' },
  "anek":          { label: "অনেক বাংলা — আধুনিক",         stack: '"Inter", "Anek Bangla", system-ui, sans-serif' },
  "baloo":         { label: "বালু দা ২ — গোলগাল",            stack: '"Plus Jakarta Sans", "Baloo Da 2", system-ui, sans-serif' },
  "mina":          { label: "মীনা — মার্জিত",                 stack: '"Inter", "Mina", system-ui, sans-serif' },
  "atma":          { label: "আত্মা — কোমল",                   stack: '"Plus Jakarta Sans", "Atma", system-ui, sans-serif' },
  "galada":        { label: "গালাদা — ক্যালিগ্রাফিক",        stack: '"Plus Jakarta Sans", "Galada", cursive' },
  "tiro":          { label: "তিরো বাংলা — সেরিফ",            stack: '"Plus Jakarta Sans", "Tiro Bangla", serif' },
  "noto-serif":    { label: "নোটো সেরিফ — ধ্রুপদী",          stack: '"Plus Jakarta Sans", "Noto Serif Bengali", serif' },
  "kalpurush":     { label: "কল্পপুরুষ — জনপ্রিয়",             stack: '"Inter", "Kalpurush", "Noto Sans Bengali", system-ui, sans-serif' },
  "solaimanlipi":  { label: "সোলাইমান লিপি — ঐতিহ্যবাহী",     stack: '"Inter", "SolaimanLipi", "Noto Sans Bengali", system-ui, sans-serif' },
  "siyamrupali":   { label: "সিয়াম রূপালী — মার্জিত",         stack: '"Inter", "Siyam Rupali", "Noto Sans Bengali", system-ui, sans-serif' },
  "nikosh":        { label: "নিকোশ — সরকারি",                 stack: '"Inter", "Nikosh", "Noto Sans Bengali", system-ui, sans-serif' },
  "mukti":         { label: "মুক্তি — সাবলীল",                 stack: '"Inter", "Mukti", "Noto Sans Bengali", system-ui, sans-serif' },
  "adorsholipi":   { label: "আদর্শলিপি — ক্লাসিক",             stack: '"Inter", "Adorsho Lipi", "Noto Sans Bengali", system-ui, sans-serif' },
  "charu-chandan": { label: "চারু চন্দন — শৈল্পিক",             stack: '"Inter", "Charu Chandan", "Noto Sans Bengali", system-ui, sans-serif' },
  "charu-chandan-3d": { label: "চারু চন্দন 3D — ত্রিমাত্রিক",   stack: '"Inter", "Charu Chandan 3D", "Noto Sans Bengali", system-ui, sans-serif' },
  "charu-chandan-hard": { label: "চারু চন্দন হার্ড — বোল্ড",    stack: '"Inter", "Charu Chandan Hard Stroke", "Noto Sans Bengali", system-ui, sans-serif' },
  "charukola-ultra-light": { label: "চারুকলা — হালকা",         stack: '"Inter", "Charukola Ultra Light", "Noto Sans Bengali", system-ui, sans-serif' },
  "apona-lohit":   { label: "আপন লোহিত — পরিচ্ছন্ন",           stack: '"Inter", "Apona Lohit", "Noto Sans Bengali", system-ui, sans-serif' },
  "vrinda":        { label: "বৃন্দা — ক্লাসিক উইন্ডোজ",         stack: '"Inter", "Vrinda", "Noto Sans Bengali", system-ui, sans-serif' },
  "bensen":        { label: "বেনসেন — আধুনিক",                stack: '"Inter", "BenSen", "Noto Sans Bengali", system-ui, sans-serif' },
  "bensen-handwriting": { label: "বেনসেন হাতের লেখা",          stack: '"Inter", "BenSen Handwriting", "Noto Sans Bengali", cursive' },
  "bangla":        { label: "বাংলা — সরল",                    stack: '"Inter", "Bangla", "Noto Sans Bengali", system-ui, sans-serif' },
  "ekushey-lohit": { label: "একুশে লোহিত — ঐতিহ্যবাহী",        stack: '"Inter", "Ekushey Lohit", "Noto Sans Bengali", system-ui, sans-serif' },
  "lohit-bengali": { label: "লোহিত বেঙ্গলি — ওপেন",            stack: '"Inter", "Lohit Bengali", "Noto Sans Bengali", system-ui, sans-serif' },
};

// Hex primary per accent (oklch-friendly, will be applied as CSS var override)
export const ACCENT_PRESETS: Record<AccentColor, { label: string; primary: string; ring: string; sidebarPrimary: string }> = {
  teal:   { label: "টিল (ডিফল্ট)", primary: "oklch(0.52 0.09 185)", ring: "oklch(0.55 0.1 185)",  sidebarPrimary: "oklch(0.52 0.09 185)" },
  blue:   { label: "নীল",          primary: "oklch(0.55 0.16 250)", ring: "oklch(0.58 0.17 250)", sidebarPrimary: "oklch(0.55 0.16 250)" },
  green:  { label: "সবুজ",         primary: "oklch(0.58 0.15 145)", ring: "oklch(0.6 0.16 145)",  sidebarPrimary: "oklch(0.58 0.15 145)" },
  purple: { label: "বেগুনি",       primary: "oklch(0.55 0.2 295)",  ring: "oklch(0.58 0.21 295)", sidebarPrimary: "oklch(0.55 0.2 295)" },
  rose:   { label: "গোলাপি",       primary: "oklch(0.6 0.22 15)",   ring: "oklch(0.62 0.22 15)",  sidebarPrimary: "oklch(0.6 0.22 15)" },
};

function read(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed, profile: { ...DEFAULT_SETTINGS.profile, ...parsed.profile }, clinic: { ...DEFAULT_SETTINGS.clinic, ...parsed.clinic } };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const listeners = new Set<(s: AppSettings) => void>();
let current: AppSettings | null = null;

function getCurrent(): AppSettings {
  if (current === null) current = read();
  return current;
}

function setAll(next: AppSettings) {
  current = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  listeners.forEach((l) => l(next));
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => (typeof window === "undefined" ? DEFAULT_SETTINGS : getCurrent()));

  useEffect(() => {
    setSettings(getCurrent());
    const l = (s: AppSettings) => setSettings(s);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);

  const update = useCallback(<K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    setAll({ ...getCurrent(), [key]: value });
  }, []);

  const reset = useCallback(() => setAll(DEFAULT_SETTINGS), []);

  return { settings, update, reset };
}
