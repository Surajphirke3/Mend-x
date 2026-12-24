"use client";

import React, { useEffect, useState } from "react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import PageHead from "@/components/console/PageHead";
import { useLanguage } from "@/lib/i18n/context";
import { useTheme, type Theme } from "@/lib/theme-context";
import { TEXT_SIZES, readTextSize, saveTextSize } from "@/lib/text-size";

export default function SettingsPage() {
  const { language, setLanguage, languages, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [size, setSize] = useState("1");

  useEffect(() => setSize(readTextSize()), []);

  return (
    <ConsoleLayout>
      <PageHead title={t("ui.tab.settings")} lead={t("set.saved")} />
      <div className="flex flex-col gap-10" style={{ maxWidth: 820 }}>
        <Choice name="language" title={t("nav.language")} value={language} options={languages.map((l) => ({ value: l.code, label: l.nativeName }))} onChange={(v) => setLanguage(v as typeof language)} />
        <Choice
          name="size"
          title={t("set.textSize")}
          value={size}
          options={TEXT_SIZES.map((s) => ({ value: s.zoom, label: t(s.label) }))}
          onChange={(v) => {
            setSize(v);
            saveTextSize(v);
          }}
        />
        <Choice
          name="screen"
          title={t("set.screen")}
          value={theme}
          options={[
            { value: "light", label: t("nav.light") },
            { value: "dark", label: t("nav.dark") },
          ]}
          onChange={(v) => setTheme(v as Theme)}
        />
      </div>
    </ConsoleLayout>
  );
}

function Choice({ name, title, value, options, onChange }: { name: string; title: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <fieldset className="fx-machines" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))" }}>
      <legend className="mx-h3">{title}</legend>
      {options.map((o) => (
        <label key={o.value} className="fx-machine" style={{ minHeight: 56 }}>
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
          <b>{o.label}</b>
        </label>
      ))}
    </fieldset>
  );
}
