"use client";

import { useState } from "react";
import { ClipboardCheck, Copy, Check, ChevronDown, ShieldAlert, AlertTriangle, FileText } from "lucide-react";
import type { InspectionSummary } from "@/lib/types";

interface Props {
  summary: InspectionSummary;
  defaultOpen?: boolean;
}

const SEVERITY_STYLES: Record<string, string> = {
  CRITICAL: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
  HIGH: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
  MODERATE: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35",
  UNDETERMINED: "bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-white/10",
};

const SOURCE_LABELS: Record<string, string> = {
  observed_in_image: "Observed in photo",
  oem_manual_context: "OEM manual context",
  suspected_from_query: "Suspected / unverified",
};

export default function InspectionSummaryCard({ summary, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(summary.plain_text_report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const sevStyle = SEVERITY_STYLES[summary.severity.level] || SEVERITY_STYLES.UNDETERMINED;
  const equipmentLabel =
    summary.equipment.name ||
    summary.equipment.detected_brand ||
    "Unspecified (confirm on nameplate)";

  const formattedTime = (() => {
    try {
      return new Date(summary.inspected_at).toLocaleString();
    } catch {
      return summary.inspected_at;
    }
  })();

  return (
    <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-slate-900/70 overflow-hidden text-xs">
      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 text-left font-semibold text-slate-900 dark:text-white cursor-pointer"
        >
          <ClipboardCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
          <span>Inspection Summary</span>
          <span className={`px-1.5 py-0.5 rounded border font-mono text-[10px] font-bold ${sevStyle}`}>
            {summary.severity.level}
          </span>
          {summary.safety_requirements.loto_required && (
            <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-mono text-[10px] font-bold">
              LOTO
            </span>
          )}
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          title="Copy technician inspection record"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-500" />
              <span>Copied report</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy report</span>
            </>
          )}
        </button>
      </div>

      {open && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-2.5">
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2 rounded-lg bg-white/80 dark:bg-black/20 border border-slate-200/60 dark:border-white/5">
              <span className="text-slate-500 dark:text-slate-400 block">Equipment / OEM</span>
              <span className="font-semibold text-slate-900 dark:text-white">{equipmentLabel}</span>
              {summary.equipment.fault_code && (
                <span className="ml-1.5 font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300">
                  {summary.equipment.fault_code}
                </span>
              )}
            </div>
            <div className="p-2 rounded-lg bg-white/80 dark:bg-black/20 border border-slate-200/60 dark:border-white/5">
              <span className="text-slate-500 dark:text-slate-400 block">Recorded</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{formattedTime}</span>
            </div>
          </div>

          {/* Severity Basis */}
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            <strong className="text-slate-800 dark:text-slate-100">Severity ({summary.severity.level}):</strong>{" "}
            {summary.severity.basis}
          </p>

          {/* Observed Visual Condition */}
          {summary.observed_visual_condition && (
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-800 dark:text-slate-100">Observed Visual Condition</div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{summary.observed_visual_condition}</p>
            </div>
          )}

          {/* Detected / Suspected Abnormalities */}
          {summary.detected_or_suspected_abnormalities.length > 0 && (
            <div className="space-y-1">
              <div className="font-semibold text-slate-800 dark:text-slate-100">Detected / Suspected Abnormalities</div>
              <ul className="space-y-1">
                {summary.detected_or_suspected_abnormalities.map((ab, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                    <span className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[9px] uppercase shrink-0 mt-0.5">
                      {SOURCE_LABELS[ab.source] || ab.source}
                    </span>
                    <span>{ab.item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommended Actions */}
          {summary.recommended_actions.length > 0 && (
            <div className="space-y-1">
              <div className="font-semibold text-slate-800 dark:text-slate-100">Recommended Actions</div>
              <ul className="space-y-0.5 text-slate-700 dark:text-slate-300">
                {summary.recommended_actions.map((act, idx) => (
                  <li key={idx}>• {act}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Manual References */}
          {summary.manual_references.length > 0 && (
            <div className="space-y-1">
              <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-sky-500" />
                <span>OEM Manual References</span>
              </div>
              <ul className="space-y-0.5 text-[11px] text-slate-600 dark:text-slate-300 font-mono">
                {summary.manual_references.map((ref, idx) => (
                  <li key={ref.citation_id || idx}>
                    • {ref.manual_name} (pp. {ref.page_start}-{ref.page_end})
                    {ref.section_path ? ` · ${ref.section_path}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Image Quality & Limitations */}
          {summary.image_quality_and_limitations.limitations.length > 0 && (
            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-900 dark:text-amber-200 space-y-0.5">
              <div className="font-semibold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Limitations & Confidence
                  {summary.image_quality_and_limitations.quality !== "not_applicable"
                    ? ` · Image Quality: ${summary.image_quality_and_limitations.quality.toUpperCase()}`
                    : ""}
                </span>
              </div>
              {summary.image_quality_and_limitations.limitations.map((lim, idx) => (
                <div key={idx}>• {lim}</div>
              ))}
            </div>
          )}

          {/* Deterministic Safety & Human Verification Footer */}
          <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-[11px] text-rose-900 dark:text-rose-200 flex items-start gap-2">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold">
                Human Verification Mandatory · LOTO: {summary.safety_requirements.loto_required ? "REQUIRED" : "Follow Site Rules"}
              </div>
              {summary.safety_requirements.notices.slice(0, 2).map((n, idx) => (
                <div key={idx}>{n}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
