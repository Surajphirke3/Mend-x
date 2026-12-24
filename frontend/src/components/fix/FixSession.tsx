"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, CircleAlert, CircleHelp, Plus } from "lucide-react";
import type { Message, TroubleshootingResponse } from "@/lib/types";
import { disambiguate, getConversationMessages, sendMessage } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import AskBox from "./AskBox";
import JobSheet from "./JobSheet";

/** Photos go to the vision-capable model id; everything else to Apex. */
const TEXT_MODEL = "apex";
const PHOTO_MODEL = "openai/gpt-oss-120b";

export interface FirstQuestion {
  query: string;
  image?: string;
}

interface Props {
  conversationId: string;
  machineId: string | null;
  /** The question typed on the start screen. Sent once, when this session opens. */
  first: FirstQuestion | null;
  fixed: boolean;
  onFixed: () => void;
}

const failed = (detail: string): TroubleshootingResponse => ({
  answer_type: "error",
  summary: detail,
  probable_causes: [],
  corrective_steps: [],
  citations: [],
  follow_up_suggestions: [],
});

/** The backend may leave lists out of short answers; the screens always expect them. */
const complete = (r: TroubleshootingResponse): TroubleshootingResponse => ({
  ...r,
  probable_causes: r.probable_causes ?? [],
  corrective_steps: r.corrective_steps ?? [],
  citations: r.citations ?? [],
  follow_up_suggestions: r.follow_up_suggestions ?? [],
});

export default function FixSession({ conversationId, machineId, first, fixed, onFixed }: Props) {
  const { t, language } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState<"answer" | "history" | null>(first ? "answer" : "history");
  const [loadError, setLoadError] = useState(false);
  const machine = useRef(machineId);
  const retry = useRef<(() => void) | null>(null);
  const started = useRef(false);
  const end = useRef<HTMLDivElement>(null);

  const add = (m: Omit<Message, "id" | "timestamp">) =>
    setMessages((prev) => [...prev, { ...m, id: `${conversationId}-${prev.length}`, timestamp: new Date().toISOString() }]);

  /** Runs a request, shows its answer, and remembers how to repeat it if it fails. */
  const run = useCallback(
    async (request: () => Promise<TroubleshootingResponse>) => {
      setBusy("answer");
      try {
        const response = complete(await request());
        add({ role: "assistant", content: response.summary, response });
      } catch (err: unknown) {
        retry.current = () => {
          setMessages((prev) => prev.slice(0, -1));
          run(request);
        };
        const detail = err instanceof Error ? err.message : "";
        add({ role: "assistant", content: detail, response: failed(detail) });
      } finally {
        setBusy(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [conversationId]
  );

  const ask = useCallback(
    (query: string, image?: string) => {
      add({ role: "user", content: query, image_data: image });
      run(() => sendMessage(conversationId, query, machine.current ?? undefined, image ? PHOTO_MODEL : TEXT_MODEL, image, language));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [conversationId, language, run]
  );

  const load = useCallback(() => {
    setBusy("history");
    setLoadError(false);
    getConversationMessages(conversationId)
      .then((data) => {
        machine.current = data.machine_id ?? null;
        setMessages(
          (data.messages || []).map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            response:
              (m.response && complete(m.response)) ||
              (m.role === "assistant" && m.answer_type
                ? {
                    ...failed(m.content),
                    answer_type: m.answer_type as TroubleshootingResponse["answer_type"],
                    confidence_level: m.confidence_level as TroubleshootingResponse["confidence_level"],
                    evidence_score: m.evidence_score ?? undefined,
                    total_latency_ms: m.total_latency_ms ?? undefined,
                  }
                : undefined),
            timestamp: m.created_at || new Date().toISOString(),
          }))
        );
      })
      .catch(() => setLoadError(true))
      .finally(() => setBusy(null));
  }, [conversationId]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (first) ask(first.query, first.image);
    else load();
  }, [first, ask, load]);

  // Bring a new question or answer to the top of the screen, so reading starts at its first line.
  const count = messages.length;
  useEffect(() => {
    if (started.current && count > 2) end.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [count]);

  const pick = (id: string) => {
    machine.current = id;
    run(() => disambiguate(conversationId, id, language));
  };

  const answer = (m: Message, i: number) => {
    const r = m.response;
    const latest = i === messages.length - 1 && busy === null;
    if (!r) return <p className="m-0">{m.content}</p>;

    if (r.answer_type === "error") {
      return (
        <div className="mx-card mx-pad flex flex-col gap-4 items-start" role="alert">
          <div className="mx-note stop w-full">
            <CircleAlert />
            <span>
              <b>{t("fx.errH")}</b>
              <br />
              {t("fx.errText")}
            </span>
          </div>
          {latest && retry.current && (
            <button type="button" className="mx-btn mx-btn-primary" onClick={() => retry.current?.()}>
              {t("fx.retry")}
            </button>
          )}
        </div>
      );
    }

    if (r.answer_type === "disambiguation_required" && r.disambiguation_options) {
      return (
        <section className="mx-card mx-pad flex flex-col gap-5">
          <div>
            <h2 className="mx-h3" style={{ fontSize: 24 }}>
              {t("fx.pickH")}
            </h2>
            <p className="m-0 mt-1" style={{ color: "var(--text-secondary)" }}>
              {t("fx.pickText")}
            </p>
          </div>
          <ul className="fx-pick">
            {r.disambiguation_options.map((o) => (
              <li key={o.machine_id}>
                <button type="button" disabled={!latest} onClick={() => pick(o.machine_id)}>
                  <span>
                    {o.machine_name}
                    <small>{o.snippet}</small>
                  </span>
                  <ChevronRight />
                </button>
              </li>
            ))}
          </ul>
        </section>
      );
    }

    if (r.answer_type !== "solution") {
      const clarify = r.answer_type === "clarification_needed";
      return (
        <section className="mx-card mx-pad flex flex-col gap-5">
          <div className="flex gap-4 items-start">
            <CircleHelp className="shrink-0 mt-1" style={{ color: "var(--mx-brand)" }} />
            <div className="flex flex-col gap-2">
              <h2 className="mx-h3" style={{ fontSize: 24 }}>
                {t(clarify ? "fx.clarifyH" : "fx.refuseH")}
              </h2>
              <p className="m-0">{r.summary}</p>
              {r.notes && <p className="m-0 mx-muted">{r.notes}</p>}
              {!clarify && (
                <p className="m-0">
                  <b>{t("fx.refuseText")}</b>
                </p>
              )}
            </div>
          </div>
          {latest && r.follow_up_suggestions.length > 0 && (
            <div className="fx-examples">
              {r.follow_up_suggestions.map((s) => (
                <button key={s} type="button" className="fx-chip" onClick={() => ask(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </section>
      );
    }

    const question = messages.slice(0, i).findLast((x) => x.role === "user")?.content ?? "";
    return (
      <JobSheet
        response={r}
        question={question}
        storageKey={`mendx_steps_${conversationId}_${i}`}
        latest={latest}
        fixed={fixed}
        busy={busy !== null}
        onAsk={(q) => ask(q)}
        onFixed={onFixed}
      />
    );
  };

  return (
    <div className="fx-thread">
      <div>
        <Link href="/dashboard" className="mx-btn mx-btn-secondary">
          <Plus />
          {t("fx.new")}
        </Link>
      </div>

      {messages.map((m, i) => (
        <div key={m.id} ref={i === messages.length - 1 ? end : undefined} style={{ scrollMarginTop: 84 }}>
          {m.role === "user" ? (
            <div className="fx-asked">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m.image_data && <img src={m.image_data} alt="" />}
              <p>
                <span className="mx-muted mx-small block">{t("fx.asked")}</span>
                {m.content}
              </p>
            </div>
          ) : (
            answer(m, i)
          )}
        </div>
      ))}

      {loadError && (
        <div className="mx-note stop" role="alert">
          <CircleAlert />
          <span>
            {t("fx.errText")}{" "}
            <button type="button" className="mx-link" style={{ color: "inherit" }} onClick={load}>
              {t("fx.retry")}
            </button>
          </span>
        </div>
      )}

      {busy && (
        <div className="mx-card mx-pad flex gap-4 items-center" role="status">
          <span className="mx-spin" />
          <span>
            <b>{t(busy === "history" ? "fx.loadingPast" : "fx.looking")}</b>
            {busy === "answer" && <span className="block" style={{ color: "var(--text-secondary)" }}>{t("fx.lookingText")}</span>}
          </span>
        </div>
      )}

      {busy !== "history" && (
        <div className="fx-follow">
          <AskBox id="follow-up" label={t("fx.follow")} hideLabel placeholder={t("fx.follow")} submitLabel={t("fx.send")} busy={busy !== null} onSubmit={ask} />
        </div>
      )}
    </div>
  );
}
