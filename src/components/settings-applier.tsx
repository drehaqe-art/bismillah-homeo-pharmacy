import { useEffect } from "react";
import { useSettings, ACCENT_PRESETS, FONT_PRESETS } from "@/hooks/use-settings";

export function SettingsApplier() {
  const { settings } = useSettings();

  // Theme (light / dark / system)
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const useDark = settings.theme === "dark" || (settings.theme === "system" && prefersDark);
      root.classList.toggle("dark", useDark);
    };
    apply();
    if (settings.theme === "system") {
      const m = window.matchMedia("(prefers-color-scheme: dark)");
      m.addEventListener("change", apply);
      return () => m.removeEventListener("change", apply);
    }
  }, [settings.theme]);

  // Accent color
  useEffect(() => {
    const root = document.documentElement;
    const preset = ACCENT_PRESETS[settings.accent];
    if (settings.accent === "teal") {
      root.style.removeProperty("--primary");
      root.style.removeProperty("--ring");
      root.style.removeProperty("--sidebar-primary");
    } else {
      root.style.setProperty("--primary", preset.primary);
      root.style.setProperty("--ring", preset.ring);
      root.style.setProperty("--sidebar-primary", preset.sidebarPrimary);
    }
  }, [settings.accent]);

  // Font scale
  useEffect(() => {
    document.documentElement.style.fontSize = `${Math.round(settings.fontScale * 100)}%`;
  }, [settings.fontScale]);

  // Font family
  useEffect(() => {
    const preset = FONT_PRESETS[settings.fontFamily];
    if (settings.fontFamily === "noto-sans") {
      document.documentElement.style.removeProperty("--font-sans");
    } else {
      document.documentElement.style.setProperty("--font-sans", preset.stack);
    }
  }, [settings.fontFamily]);

  // Language (sets <html lang> attribute)
  useEffect(() => {
    document.documentElement.lang = settings.language;
  }, [settings.language]);

  return null;
}
