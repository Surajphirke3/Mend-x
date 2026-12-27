"use client";

import { CircleAlert, CircleHelp } from "lucide-react";
import { Suggestions } from "@/components/chat/AnswerCard";
import { useLanguage } from "@/lib/i18n/context";

interface Props {
  type: string;
  summary: string;
  notes?: string;
  suggestions: string[];
  onSuggestionClick?: (s: string) => void;
}

const TITLE: Record<string, string> = { clarification_needed: "h.needMore", insufficient_information: "h.notInManual", out_of_scope: "h.notMachine", error: "h.askFail" };

export default function RefusalMessage({ type, summary, notes, suggestions, onSuggestionClick }: Props) {
  const { t } = useLanguage();
  const Icon = type === "clarification_needed" ? CircleHelp : CircleAlert;
  return (
    <div className="card col in" style={{ gap: 16 }}>
      <div className="flex items-start gap-4">
        <span className={`ic ${type === "error" ? "coral" : "honey"}`}><Icon aria-hidden="true" /></span>
        <div className="min-w-0">
          <h2 className="h3">{t(TITLE[type] ?? "h.needMore")}</h2>
          <p style={{ margin: "6px 0 0", overflowWrap: "anywhere" }}>{summary}</p>
          {notes && <p className="mute" style={{ margin: "8px 0 0" }}>{notes}</p>}
        </div>
      </div>
      <Suggestions items={suggestions} onAsk={onSuggestionClick} />
    </div>
  );
}
