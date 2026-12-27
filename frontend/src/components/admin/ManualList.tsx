"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight, RotateCcw, Trash2 } from "lucide-react";
import { deleteManual, getManualStatus, reprocessManual } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import type { Manual } from "@/lib/types";

const BUSY = ["pending", "processing", "reprocessing"];

export function StatusTag({ manual }: { manual: Manual }) {
  const { t } = useLanguage();
  const s = manual.processing_status;
  const [cls, k] = s === "completed" ? ["ok", "ui.p.docs.completed"] : s === "failed" ? ["bad", "h.notRead"] : ["wait", "ui.p.docs.processing"];
  return <span className={`tag ${cls}`}>{t(k)}</span>;
}

/** Manuals with their state. Admins and managers can also read again or delete. */
export default function ManualList({ manuals, onRefresh }: { manuals: Manual[]; onRefresh: () => void }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const canEdit = user?.role === "admin" || user?.role === "manager";
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const refresh = useRef(onRefresh);
  refresh.current = onRefresh;

  // While a manual is being read, look every 4 seconds and reload the list once one finishes
  const waiting = manuals.filter((m) => BUSY.includes(m.processing_status)).map((m) => m.id).join(",");
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(async () => {
      const states = await Promise.all(waiting.split(",").map((id) => getManualStatus(id).catch(() => null)));
      if (states.some((s) => s && !BUSY.includes(s.processing_status))) refresh.current();
    }, 4000);
    return () => clearInterval(timer);
  }, [waiting]);

  const act = async (m: Manual, ask: string, run: (id: string) => Promise<unknown>, fail: string) => {
    if (!window.confirm(`${m.title}\n\n${t(ask)}`)) return;
    setBusy(m.id);
    setError("");
    try {
      await run(m.id);
      onRefresh();
    } catch (err) {
      setError(`${t(fail)} ${err instanceof Error && !(err instanceof TypeError) ? err.message : ""}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="col" style={{ gap: 10 }}>
      {error && <p className="err" role="alert">{error}</p>}
      <ul className="plain col" style={{ gap: 10 }}>
        {manuals.map((m) => (
          <li key={m.id} className="card manrow" style={{ padding: 8, borderRadius: 22, opacity: busy === m.id ? 0.5 : 1 }}>
            <Link href={`/documents/${m.id}`} className="rowlink flex items-center flex-1 min-w-0" style={{ gap: 14, padding: 8, borderRadius: 16, color: "var(--ink)", textDecoration: "none" }}>
              <span className={`ic ic-s ${m.processing_status === "failed" ? "coral" : ""}`}><BookOpen aria-hidden="true" /></span>
              <span className="flex-1 min-w-0">
                <b style={{ display: "block", fontWeight: 600, lineHeight: 1.35, overflowWrap: "anywhere" }}>{m.title}</b>
                <span className="mute small-t" style={{ overflowWrap: "anywhere" }}>
                  {[m.machine_name ?? t("ui.p.docs.unassigned"), m.page_count ? `${t("ui.p.docs.pages")}: ${m.page_count}` : ""].filter(Boolean).join(" · ")}
                </span>
              </span>
              {!canEdit && <ChevronRight size={20} style={{ flex: "none" }} aria-hidden="true" />}
            </Link>
            <span className="flex items-center" style={{ gap: 2, padding: "0 8px" }}>
              <StatusTag manual={m} />
              {canEdit && (
                <span className="flex" style={{ marginLeft: "auto" }}>
                  <button type="button" className="icb" disabled={!!busy || BUSY.includes(m.processing_status)} aria-label={`${t("ui.p.docs.reprocess")}: ${m.title}`} title={t("ui.p.docs.reprocess")} onClick={() => act(m, "ui.p.doc.confirm", reprocessManual, "ui.p.docs.reFail")}>
                    <RotateCcw size={20} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                  <button type="button" className="icb danger" disabled={!!busy} aria-label={`${t("ui.p.docs.del")}: ${m.title}`} title={t("ui.p.docs.del")} onClick={() => act(m, "h.delManual", deleteManual, "ui.p.docs.delFail")}>
                    <Trash2 size={20} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </span>
              )}
            </span>
            {m.processing_status === "failed" && <p className="mute small-t" style={{ flexBasis: "100%", margin: 0, padding: "0 16px 10px", overflowWrap: "anywhere" }}>{t("h.couldNot")}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
