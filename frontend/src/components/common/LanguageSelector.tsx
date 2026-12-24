"use client";

import { useLanguage } from "@/lib/i18n/context";
import type { SupportedLanguage } from "@/lib/i18n/translations";

/** The phone's own picker: every language is written in its own script, so it needs no flags. */
export default function LanguageSelector() {
  const { language, setLanguage, languages, t } = useLanguage();
  return (
    <select
      className="mx-input"
      style={{ width: "auto", minHeight: 44, paddingBlock: 6 }}
      aria-label={t("nav.language")}
      value={language}
      onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
    >
      {languages.map((l) => (
        <option key={l.code} value={l.code}>
          {l.nativeName}
        </option>
      ))}
    </select>
  );
}
