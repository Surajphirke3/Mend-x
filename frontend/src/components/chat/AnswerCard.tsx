"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Check, ChevronDown, Copy, Lock, TriangleAlert } from "lucide-react";
import ReadAloud from "@/components/common/ReadAloud";
import { useLanguage } from "@/lib/i18n/context";
import type { TroubleshootingResponse } from "@/lib/types";

interface Props {
  response: TroubleshootingResponse;
  done: number[];
  onTick: (step: number) => void;
  onAsk: (q: string) => void;
}

/** One answer: what is wrong, steps to tick off, and the manual pages they came from. */
export default function AnswerCard({ response: r, done, onTick, onAsk }: Props) {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  const steps = r.corrective_steps ?? [];
  const causes = r.probable_causes ?? [];
  const pages = r.citations ?? [];
  const finished = steps.length > 0 && steps.every((_, i) => done.includes(i));

  const copy = async () => {
    const text = [r.summary, r.error_meaning, ...steps.map((s, i) => `${i + 1}. ${s.action}${s.warning ? ` (${s.warning})` : ""}`), ...pages.map((c) => `${c.manual_name}, ${page(c)}`)].filter(Boolean).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  const page = (c: { page_start: number; page_end: number }) => `${t("h.page")} ${c.page_start}${c.page_end && c.page_end !== c.page_start ? `–${c.page_end}` : ""}`;

  return (
    <article className="col in" style={{ gap: 14 }}>
      <div className="answer">
      <div className="col" style={{ gap: 14, padding: "clamp(18px, 2.4vw, 26px)" }}>
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            {r.ocr_result?.error_code && <span className="tag wait" style={{ marginBottom: 8 }}>{r.ocr_result.error_code}</span>}
            <h2 className="m0" style={{ fontSize: "clamp(22px, 2.6vw, 28px)", lineHeight: 1.22, fontWeight: 600, letterSpacing: "-.03em", overflowWrap: "anywhere" }}>{r.summary}</h2>
          </div>
          <button type="button" className="icb" onClick={copy} aria-label={t(copied ? "ui.p.search.copied" : "ui.p.search.copy")}>
            {copied ? <Check size={22} className="tick" aria-hidden="true" /> : <Copy size={20} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        </div>
        {r.error_meaning && r.error_meaning !== r.summary && <p className="m0" style={{ color: "var(--ink-2)", overflowWrap: "anywhere" }}>{r.error_meaning}</p>}
        {r.confidence_level === "LOW" && <p className="note"><TriangleAlert size={22} style={{ flex: "none" }} aria-hidden="true" />{t("h.lowConf")}</p>}
      </div>

      {steps.length > 0 && (
        <div className="steps-in">
          <p className="note" style={{ alignItems: "center" }}><Lock size={22} style={{ flex: "none" }} aria-hidden="true" />{t("h.lockFirst")}</p>
          <div className="row justify-between" style={{ gap: 10, padding: "4px 6px 0" }}>
            <p className="m0" style={{ fontWeight: 600 }} aria-live="polite">{t("h.stepsDone").replace("{a}", String(done.length)).replace("{b}", String(steps.length))}</p>
            <ReadAloud lang={language} lines={steps.flatMap((s) => (s.warning ? [s.warning, s.action] : [s.action]))} />
          </div>
          <div className="bar" style={{ margin: "0 6px 4px" }} aria-hidden="true"><i style={{ width: `${(Math.min(done.length, steps.length) / steps.length) * 100}%` }} /></div>
          <ol className="plain col" style={{ gap: 8 }}>
            {steps.map((s, i) => {
              const on = done.includes(i);
              return (
                <li key={i}>
                  <button type="button" className={`tile w-full flex items-start gap-4${on ? " isdone" : ""}`} aria-pressed={on} onClick={() => onTick(i)}>
                    <span className={`numdot${on ? " ok" : ""}`}>{on ? <Check size={18} className="tick" aria-hidden="true" /> : i + 1}</span>
                    <span className="min-w-0" style={{ paddingTop: 3, fontSize: 18, lineHeight: 1.4, overflowWrap: "anywhere" }}>
                      {s.action}
                      {s.warning && (
                        <span className="flex items-start gap-2 honey" style={{ marginTop: 10, padding: "8px 12px", borderRadius: 12, fontSize: 16, fontWeight: 500 }}>
                          <TriangleAlert size={20} style={{ flex: "none", marginTop: 1 }} aria-hidden="true" />
                          {s.warning}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {finished && <p className="okbox in" role="status"><Check size={22} className="tick" aria-hidden="true" />{t("h.allDone")}</p>}
        </div>
      )}
      </div>

      {causes.length > 0 && (
        <details className="qa">
          <summary>{t("h.whyHap")}<ChevronDown size={22} strokeWidth={1.8} aria-hidden="true" /></summary>
          <ul style={{ margin: 0, padding: "0 0 18px 22px", listStyle: "disc" }}>
            {causes.map((c, i) => <li key={i} style={{ padding: "4px 0" }}>{c}</li>)}
          </ul>
        </details>
      )}
      {r.notes && <p className="card m0">{r.notes}</p>}

      {pages.length > 0 && (
        <section className="col" style={{ gap: 10 }}>
          <h3 className="h3 flex items-center gap-2"><BookOpen size={22} strokeWidth={1.8} aria-hidden="true" />{t("ui.home.fromManual")}</h3>
          <div>
            {pages.map((c, i) => (
              <details key={c.citation_id ?? i} className="qa">
                <summary>
                  <span className="min-w-0">
                    <span className="mute" style={{ display: "block", fontSize: 15 }}>{c.manual_name}</span>
                    {page(c)}
                  </span>
                  <ChevronDown size={22} strokeWidth={1.8} aria-hidden="true" />
                </summary>
                {c.excerpt && <p style={{ overflowWrap: "anywhere", whiteSpace: "pre-line", fontSize: 16 }}>{c.excerpt}</p>}
                {c.manual_id && <Link href={`/documents/${c.manual_id}`} className="btn btn2 btn-s" style={{ marginBottom: 18 }}>{t("ui.p.docs.open")}</Link>}
              </details>
            ))}
          </div>
        </section>
      )}

      <Suggestions items={r.follow_up_suggestions ?? []} onAsk={onAsk} />
    </article>
  );
}

export function Suggestions({ items, onAsk }: { items: string[]; onAsk?: (q: string) => void }) {
  const { t } = useLanguage();
  if (!items.length || !onAsk) return null;
  return (
    <div className="col" style={{ gap: 10 }}>
      <h3 className="m0" style={{ fontSize: 16, fontWeight: 600 }}>{t("h.askNext")}</h3>
      <div className="row" style={{ gap: 8 }}>
        {items.map((s) => (
          <button key={s} type="button" className="chip" style={{ textAlign: "left", justifyContent: "flex-start", fontWeight: 500 }} onClick={() => onAsk(s)}>{s}</button>
        ))}
      </div>
    </div>
  );
}
