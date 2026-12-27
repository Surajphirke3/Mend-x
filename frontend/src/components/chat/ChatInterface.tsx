"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, RotateCcw, Zap, Volume2, PowerOff } from "lucide-react";
import AnswerCard from "@/components/chat/AnswerCard";
import DisambiguationCard from "@/components/chat/DisambiguationCard";
import RefusalMessage from "@/components/chat/RefusalMessage";
import MessageInput from "@/components/chat/MessageInput";
import Spinner from "@/components/ui/Spinner";
import { createConversation, disambiguate, getConversationMessages, sendMessage } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import { setMachine, useMachines } from "@/lib/machine";
import { getTicks, saveTicks } from "@/lib/ticks";
import type { Message, TroubleshootingResponse } from "@/lib/types";

interface Props {
  conversationId: string | null;
  prompt?: string;
  promptMachine?: string | null;
}
type Job = { kind: "ask"; text: string; image?: string } | { kind: "pick"; machineId: string };

const EXAMPLES = [
  { k: "h.ex1", icon: Zap },
  { k: "h.ex2", icon: Volume2 },
  { k: "h.ex3", icon: PowerOff },
];
const PHOTO_MODEL = "openai/gpt-oss-120b"; // Apex, by the name the server uses for photos

export default function ChatInterface({ conversationId, prompt = "", promptMachine }: Props) {
  const { t, language } = useLanguage();
  const router = useRouter();
  const { machine } = useMachines();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState(prompt);
  const [loading, setLoading] = useState(!!conversationId);
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState<{ job: Job; detail: string } | null>(null);
  const [gone, setGone] = useState(false);
  const [done, setDone] = useState<Record<number, number[]>>({});
  /** The conversation on screen. Lets a new question change the address without loading itself again. */
  const conv = useRef<string | null>(null);
  const lastRow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (promptMachine) setMachine(promptMachine);
  }, [promptMachine]);

  useEffect(() => {
    if (conversationId === conv.current) return;
    conv.current = conversationId;
    setMessages([]);
    setFailed(null);
    setGone(false);
    setAsking(false);
    setDone(conversationId ? getTicks(conversationId).done : {});
    if (!conversationId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getConversationMessages(conversationId)
      .then((data) => {
        if (conv.current !== conversationId) return;
        if (data.machine_id) setMachine(data.machine_id);
        setMessages(
          (data.messages || []).map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timestamp: m.created_at,
            response:
              m.response ||
              (m.role === "assistant"
                ? ({ answer_type: m.answer_type ?? "solution", summary: m.content, probable_causes: [], corrective_steps: [], citations: [], follow_up_suggestions: [] } as TroubleshootingResponse)
                : undefined),
          }))
        );
      })
      .catch(() => conv.current === conversationId && setGone(true))
      .finally(() => conv.current === conversationId && setLoading(false));
  }, [conversationId]);

  const count = messages.length;
  useEffect(() => {
    if (count > 0) lastRow.current?.scrollIntoView({ block: "start" });
  }, [count]);

  const run = useCallback(
    async (job: Job) => {
      setFailed(null);
      setAsking(true);
      const started = conv.current;
      let id = started;
      try {
        if (!id) {
          id = (await createConversation()).conversation_id;
          if (conv.current !== started) return; // the person opened something else meanwhile
          conv.current = id;
          router.replace(`/fix?c=${id}`, { scroll: false });
        }
        const res =
          job.kind === "pick"
            ? await disambiguate(id, job.machineId, language)
            : await sendMessage(id, job.text, machine?.id, job.image ? PHOTO_MODEL : "apex", job.image, language);
        if (conv.current !== id) return;
        setMessages((prev) => [...prev, { id: crypto.randomUUID?.() ?? String(Date.now()), role: "assistant", content: res.summary, response: res, timestamp: new Date().toISOString() }]);
      } catch (err) {
        if (conv.current !== id) return;
        setFailed({ job, detail: err instanceof Error && !(err instanceof TypeError) ? err.message : "" });
      } finally {
        if (conv.current === id) setAsking(false);
      }
    },
    [language, machine?.id, router]
  );

  const ask = (text: string, image?: string) => {
    if (asking) return;
    const query = text.trim() || t("h.photoAsk");
    setDraft("");
    setMessages((prev) => [...prev, { id: `q${Date.now()}`, role: "user", content: query, image_data: image, timestamp: new Date().toISOString() }]);
    run({ kind: "ask", text: query, image });
  };

  const tick = (row: number, step: number, total: number) => {
    const id = conv.current;
    // From the newest state, so quick taps one after another all count
    setDone((now) => {
      const had = now[row] ?? [];
      const next = { ...now, [row]: had.includes(step) ? had.filter((s) => s !== step) : [...had, step] };
      if (id) saveTicks(id, { done: next, total, last: row });
      return next;
    });
  };

  // Remember how many steps the newest answer has, so the dashboard can show progress
  useEffect(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const total = messages[i].response?.corrective_steps?.length ?? 0;
      if (total && conv.current) {
        const saved = getTicks(conv.current);
        if (saved.last !== i || saved.total !== total) saveTicks(conv.current, { done: saved.done, total, last: i });
        return;
      }
    }
  }, [messages]);

  if (loading)
    return (
      <div style={{ display: "grid", placeItems: "center", minHeight: "40vh" }}>
        <Spinner size="lg" label={t("h.loading")} />
      </div>
    );

  if (count === 0)
    return (
      <div className="col ask in" style={{ gap: 18 }}>
        <h1 className="pt">{t("h.whatWrong")}</h1>
        {gone && <p className="err">{t("h.goneQ")}</p>}
        <div className="card">
          <MessageInput key={prompt} big initial={draft} busy={asking} onSend={ask} />
        </div>
        <h2 className="h3">{t("h.orTap")}</h2>
        <div className="col" style={{ gap: 10 }}>
          {EXAMPLES.map(({ k, icon: Icon }) => (
            <button key={k} type="button" className="tile flex items-center gap-4" onClick={() => ask(t(k))} disabled={asking}>
              <span className="ic ic-s honey"><Icon aria-hidden="true" /></span>
              {t(k)}
            </button>
          ))}
        </div>
      </div>
    );

  return (
    <div className="col ask" style={{ gap: 18 }}>
      <h1 className="sr">{t("ui.fix")}</h1>
      {messages.map((m, i) => (
        <div key={m.id} ref={i === count - 1 ? lastRow : undefined} style={{ scrollMarginTop: 72 }}>
          {m.role === "user" ? (
            <div className="card" style={{ background: "var(--g-ask)", padding: "16px 20px" }}>
              <span className="mute small-t" style={{ fontWeight: 600 }}>{t("h.youAsked")}</span>
              <p style={{ margin: "2px 0 0", fontSize: 19, lineHeight: 1.4, fontWeight: 600, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>{m.content}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {m.image_data && <img src={m.image_data} alt={t("h.photo")} style={{ marginTop: 12, maxHeight: 220, maxWidth: "100%", borderRadius: 16 }} />}
            </div>
          ) : (
            m.response && (
              <Answer response={m.response} done={done[i] ?? []} onTick={(s) => tick(i, s, m.response!.corrective_steps.length)} onAsk={ask} onPick={(id) => { setMachine(id); run({ kind: "pick", machineId: id }); }} />
            )
          )}
        </div>
      ))}

      <div aria-live="polite">
        {asking && (
          <div className="card in"><Spinner label={t("h.reading")} /></div>
        )}
        {failed && (
          <div className="err col in" style={{ gap: 10, padding: 18 }}>
            <span className="flex items-start gap-3"><CircleAlert size={22} style={{ flex: "none", marginTop: 2 }} aria-hidden="true" />{t("h.askFail")}</span>
            {failed.detail && <span className="small-t" style={{ fontWeight: 400, overflowWrap: "anywhere" }}>{failed.detail}</span>}
            <button type="button" className="btn btn2 btn-s" style={{ alignSelf: "flex-start" }} onClick={() => run(failed.job)}>
              <RotateCcw aria-hidden="true" />
              {t("h.tryAgain")}
            </button>
          </div>
        )}
      </div>

      {!asking && !failed && (
        <div className="card">
          <MessageInput busy={asking} onSend={ask} label={t("h.askMore")} />
        </div>
      )}
      <button type="button" className="btn btn2" style={{ alignSelf: "flex-start" }} onClick={() => router.push("/fix")}>
        {t("h.newQ")}
      </button>
    </div>
  );
}

function Answer({ response, done, onTick, onAsk, onPick }: { response: TroubleshootingResponse; done: number[]; onTick: (step: number) => void; onAsk: (q: string) => void; onPick: (machineId: string) => void }) {
  switch (response.answer_type) {
    case "disambiguation_required":
      return <DisambiguationCard summary={response.summary} options={response.disambiguation_options ?? []} onSelect={onPick} />;
    case "insufficient_information":
    case "clarification_needed":
    case "out_of_scope":
    case "error":
      return <RefusalMessage type={response.answer_type} summary={response.summary} notes={response.notes} suggestions={response.follow_up_suggestions ?? []} onSuggestionClick={onAsk} />;
    default:
      return <AnswerCard response={response} done={done} onTick={onTick} onAsk={onAsk} />;
  }
}
