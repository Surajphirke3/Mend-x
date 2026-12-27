"use client";

import { Check, Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { useMenu } from "@/components/common/useMenu";

/** Language menu. "pill" shows the language name, "icon" only the globe. */
export default function LanguageSelector({ variant = "pill", direction = "down" }: { variant?: "pill" | "icon"; direction?: "up" | "down" }) {
  const { language, currentMeta, setLanguage, languages, t } = useLanguage();
  const { open, setOpen, ref } = useMenu();

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className={variant === "pill" ? "chip glass hb" : "icb"}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`${t("nav.language", "Language")}: ${currentMeta.nativeName}`}
      >
        <Globe size={variant === "pill" ? 20 : 22} strokeWidth={1.8} aria-hidden="true" />
        {variant === "pill" && <span className="lw">{currentMeta.nativeName}</span>}
      </button>
      {open && (
        <div className={`menu${direction === "up" ? " up" : ""}`}>
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              lang={l.code}
              className={l.code === language ? "on" : ""}
              aria-pressed={l.code === language}
              onClick={() => {
                setLanguage(l.code);
                setOpen(false);
              }}
            >
              <span className="flex-1">{l.nativeName}</span>
              {l.code === language && <Check size={20} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
