"use client";

import { ArrowRight, CircleHelp } from "lucide-react";
import type { DisambiguationOption } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

/** The same code is in more than one manual: ask which machine it is. */
export default function DisambiguationCard({ summary, options, onSelect }: { summary?: string; options: DisambiguationOption[]; onSelect: (machineId: string) => void }) {
  const { t } = useLanguage();
  return (
    <div className="card col in" style={{ gap: 14 }}>
      <div className="flex items-start gap-4">
        <span className="ic honey"><CircleHelp aria-hidden="true" /></span>
        <div className="min-w-0">
          <h2 className="h3">{t("h.which")}</h2>
          <p className="mute" style={{ margin: "4px 0 0" }}>{t("h.w3d")}</p>
        </div>
      </div>
      {options.length === 0 && summary && <p className="m0">{summary}</p>}
      {options.map((o) => (
        <button key={o.machine_id} type="button" className="tile sky flex items-center gap-3" style={{ color: "var(--ink)" }} onClick={() => onSelect(o.machine_id)}>
          <span className="flex-1 min-w-0">
            {o.machine_name}
            {o.snippet && <span className="clamp2 mute" style={{ fontSize: 15, fontWeight: 400 }}>{o.snippet}</span>}
          </span>
          <ArrowRight size={22} style={{ flex: "none" }} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
