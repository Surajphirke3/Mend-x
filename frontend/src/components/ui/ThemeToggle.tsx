"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/lib/i18n/context";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <button type="button" className="icb" onClick={toggleTheme} aria-label={t(dark ? "h.light" : "h.dark")}>
      <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}
