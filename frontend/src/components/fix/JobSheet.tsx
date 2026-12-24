"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, CircleCheck, CircleHelp, Share2, Square, TriangleAlert, Volume2 } from "lucide-react";
import type { Citation, TroubleshootingResponse } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

interface Props {
  response: TroubleshootingResponse;
  question: string;
  /** Where ticked steps are remembered, so a page reload does not lose the worker's place. */
  storageKey: string;
  latest: boolean;
  fixed: boolean;
  busy: boolean;
  onAsk: (question: string) => void;
  onFixed: () => void;
}

/** The alarm code, but only when the answer itself talks about the same code. */
export function findCode(r: TroubleshootingResponse, question: string): string | null {
  const answer = [r.summary, r.error_meaning, ...r.citations.map((c) => c.excerpt)].join(" ").toLowerCase();
  const candidates = [
    r.ocr_result?.error_code,
    question.match(/\b(?:alarm|error|fault|event|code)\s*#?\s*([a-z]{0,5}[-_]?\d{1,6})\b/i)?.[0],
    question.match(/\b[A-Z]{1,5}[-_]?\d{2,6}\b/)?.[0],
  ];
  for (const c of candidates) {
    const digits = c?.match(/[a-z]*[-_]?\d+$/i)?.[0].toLowerCase();
    if (c && digits && answer.includes(digits)) return c.toUpperCase();
  }
  return null;
}

export default function JobSheet({ response: r, question, storageKey, latest, fixed, busy, onAsk, onFixed }: Props) {
  const { t, language } = useLanguage();
  const [done, setDone] = useState<number[]>([]);
  const [openPage, setOpenPage] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [canRead, setCanRead] = useState(false);
  const [copied, setCopied] = useState(false);
  const readingRef = useRef(false);

  useEffect(() => {
    setCanRead("speechSynthesis" in window);
    try {
      setDone(JSON.parse(localStorage.getItem(storageKey) ?? "[]"));
    } catch {
      /* storage blocked: ticks last for this visit only */
    }
    return () => {
      if (readingRef.current) window.speechSynthesis.cancel();
    };
  }, [storageKey]);

  const steps = r.corrective_steps;
  const code = findCode(r, question);
  const machine = r.citations[0]?.machine_name;
  const confidence = r.confidence_level;
  const progress = t("fx.progress").replace("{a}", String(done.length)).replace("{b}", String(steps.length));

  const toggle = (n: number) => {
    const next = done.includes(n) ? done.filter((x) => x !== n) : [...done, n];
    setDone(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  /** Warnings always come before the step they protect, on screen, in speech and in shared text. */
  const plainText = () =>
    [
      [code, machine].filter(Boolean).join(", "),
      r.summary,
      ...steps.flatMap((s) => [s.warning && `${t("fx.danger")}: ${s.warning}`, `${s.step_number}. ${s.action}`]),
    ]
      .filter(Boolean)
      .join("\n");

  const read = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (reading) {
      readingRef.current = false;
      return setReading(false);
    }
    const speech = new SpeechSynthesisUtterance(plainText());
    speech.lang = r.language_detected || r.language || language;
    speech.rate = 0.92;
    speech.onend = speech.onerror = () => {
      readingRef.current = false;
      setReading(false);
    };
    readingRef.current = true;
    setReading(true);
    synth.speak(speech);
  };

  const share = async () => {
    const text = `${plainText()}\n\n${r.citations.map((c) => `${c.manual_name}, ${t("fx.page").replace("{n}", String(c.page_start))}`).join("\n")}`;
    try {
      if (navigator.share) return await navigator.share({ title: "MEND-X", text });
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* the person closed the share sheet */
    }
  };

  const page = (c: Citation) => (
    <div className="fx-page">
      <b>{c.manual_name}</b>
      <p>{c.excerpt}</p>
      {c.manual_id && (
        <Link href={`/documents/${c.manual_id}`} className="mx-link">
          {t("fx.openManual")}
        </Link>
      )}
    </div>
  );

  const pageLabel = (c: Citation) => t("fx.page").replace("{n}", String(c.page_start));

  return (
    <article className="fx-job">
      <header className="fx-job-head">
        {(code || machine) && (
          <div className="fx-job-id">
            {code && <span className="mx-lcd mx-lcd-big">{code}</span>}
            {machine && <span>{machine}</span>}
          </div>
        )}
        <p>{r.summary}</p>
        {r.ocr_result?.error_code && (
          <span>
            {t("fx.ocr")} <span className="mx-lcd">{r.ocr_result.error_code}</span>
          </span>
        )}
        <div className="fx-job-tools">
          {canRead && (
            <button type="button" onClick={read} aria-pressed={reading}>
              {reading ? <Square /> : <Volume2 />}
              {reading ? t("fx.stopListen") : t("fx.listen")}
            </button>
          )}
          <button type="button" onClick={share}>
            <Share2 />
            <span aria-live="polite">{copied ? t("fx.copied") : t("fx.share")}</span>
          </button>
        </div>
      </header>

      <div className="fx-job-body">
        {confidence && (
          <div className={`mx-note${confidence === "HIGH" ? " ok" : confidence === "LOW" ? " stop" : ""}`}>
            {confidence === "HIGH" ? <CircleCheck /> : <CircleHelp />}
            <b>{t(`fx.conf.${confidence}`)}</b>
          </div>
        )}

        {steps.length > 0 && (
          <section>
            <div className="fx-stephead">
              <h2 className="mx-h3" style={{ fontSize: 24 }}>
                {t("fx.do")}
              </h2>
              <span className="mx-muted" aria-live="polite">
                {progress}
              </span>
            </div>
            <div className="fx-bar" style={{ margin: "12px 0 16px" }} aria-hidden="true">
              <i style={{ width: `${(done.length / steps.length) * 100}%` }} />
            </div>
            <ol className="fx-steps">
              {steps.map((s) => {
                const cites = r.citations.filter((c) => s.citation_ids?.includes(c.citation_id));
                const isDone = done.includes(s.step_number);
                return (
                  <li key={s.step_number} className={`fx-step${isDone ? " done" : ""}`}>
                    {s.warning && (
                      <div className="mx-warn">
                        <TriangleAlert strokeWidth={2.4} />
                        <span>
                          <b>{t("fx.danger")}</b>
                          {s.warning}
                        </span>
                      </div>
                    )}
                    <label>
                      <input type="checkbox" checked={isDone} onChange={() => toggle(s.step_number)} />
                      <span>
                        {s.step_number}. {s.action}
                      </span>
                    </label>
                    {cites.length > 0 && (
                      <div className="fx-step-sub">
                        {cites.map((c) => {
                          const key = `${s.step_number}-${c.citation_id}`;
                          const open = openPage === key;
                          return (
                            <div key={key} className="w-full flex flex-col gap-2 items-start">
                              <button type="button" className="mx-link" style={{ minHeight: 44 }} aria-expanded={open} onClick={() => setOpenPage(open ? null : key)}>
                                {pageLabel(c)}
                              </button>
                              {open && page(c)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {latest && steps.length > 0 && (
          <section className="fx-result" aria-live="polite">
            {fixed ? (
              <div className="mx-note ok">
                <CircleCheck />
                <b>{t("fx.good")}</b>
              </div>
            ) : (
              <>
                <h2 className="mx-h3">{t("fx.running")}</h2>
                <div className="fx-result-btns">
                  <button type="button" className="mx-btn mx-btn-primary" onClick={onFixed}>
                    {t("fx.yes")}
                  </button>
                  <button type="button" className="mx-btn mx-btn-secondary" disabled={busy} onClick={() => onAsk(t("fx.stillQuery"))}>
                    {t("fx.no")}
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        <div>
          {(r.probable_causes.length > 0 || r.error_meaning) && (
            <details className="fx-more">
              <summary>
                {t("fx.why")}
                <ChevronDown />
              </summary>
              {r.error_meaning && <p style={{ margin: "0 0 12px" }}>{r.error_meaning}</p>}
              <ul>
                {r.probable_causes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </details>
          )}
          {r.citations.length > 0 && (
            <details className="fx-more">
              <summary>
                {t("fx.sources")}
                <ChevronDown />
              </summary>
              <div className="flex flex-col gap-3" style={{ paddingBottom: 18 }}>
                {r.citations.map((c) => (
                  <div key={c.citation_id}>
                    <span className="mx-muted">{pageLabel(c)}</span>
                    {page(c)}
                  </div>
                ))}
              </div>
            </details>
          )}
          <details className="fx-more">
            <summary>
              {t("fx.eng")}
              <ChevronDown />
            </summary>
            <dl>
              {(
                [
                  ["Model", r.model_used ?? r.model],
                  ["Confidence", confidence],
                  ["Evidence score", r.evidence_score?.toFixed(2)],
                  ["Best match", r.citations[0]?.relevance_score?.toFixed(2)],
                  ["Section", r.citations[0]?.section_path],
                  ["Total time", r.total_latency_ms != null ? `${Math.round(r.total_latency_ms)} ms` : undefined],
                  ["Notes", r.notes],
                ] as const
              )
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="contents">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
            </dl>
          </details>
        </div>

        {latest && r.follow_up_suggestions.length > 0 && (
          <div className="flex flex-col gap-3">
            <b>{t("fx.askMore")}</b>
            <div className="fx-examples">
              {r.follow_up_suggestions.map((s) => (
                <button key={s} type="button" className="fx-chip" disabled={busy} onClick={() => onAsk(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
