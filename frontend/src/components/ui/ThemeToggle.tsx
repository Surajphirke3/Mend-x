"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/lib/i18n/context";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = theme === "dark" ? t("nav.light") : t("nav.dark");
  return (
    <button type="button" onClick={toggleTheme} title={label} aria-label={label} className={`mx-icon-btn ${className}`}>
      {theme === "dark" ? <Sun /> : <Moon />}
    </button>
  );
}
