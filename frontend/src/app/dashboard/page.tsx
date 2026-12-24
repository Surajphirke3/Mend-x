"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, Trash2 } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import AskBox from "@/components/fix/AskBox";
import FixSession, { type FirstQuestion } from "@/components/fix/FixSession";
import { createConversation, deleteConversation, getMachines, listConversations } from "@/lib/api";
import type { ConversationItem } from "@/lib/api";
import type { Machine } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const EXAMPLES = ["Haas VF-4, Alarm 102", "Siemens S120, F01043", "PowerFlex 755, F004"];
const FIXED_KEY = "mendx_fixed";
const MACHINE_KEY = "mendx_machine";
/** Up to this many machines are shown as buttons; a longer list becomes a drop-down. */
const MAX_BUTTONS = 7;

const readStore = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const writeStore = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage blocked: nothing to remember */
  }
};

export default function DashboardPage() {
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}

function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  // The open job lives in the address, so Back, reload and shared links all work.
  const jobId = params.get("job");
  const prompt = params.get("prompt") ?? "";
  const promptMachine = params.get("machine");

  const [machines, setMachines] = useState<Machine[]>([]);
  const [machineId, setMachineId] = useState("");
  const [past, setPast] = useState<ConversationItem[]>([]);
  const [first, setFirst] = useState<(FirstQuestion & { id: string }) | null>(null);
  const [fixed, setFixed] = useState<string[]>([]);
  const [starting, setStarting] = useState(false);
  const [startFailed, setStartFailed] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    try {
      setFixed(JSON.parse(readStore(FIXED_KEY) ?? "[]"));
    } catch {
      /* ignore a damaged entry */
    }
    getMachines()
      .then((list) => {
        setMachines(list);
        const wanted = promptMachine ?? readStore(MACHINE_KEY);
        if (wanted && list.some((m) => m.id === wanted)) setMachineId(wanted);
      })
      .catch(console.error);
    listConversations().then((items) => setPast(items ?? [])).catch(console.error);
  }, [user, promptMachine]);

  const chooseMachine = (id: string) => {
    setMachineId(id);
    writeStore(MACHINE_KEY, id);
  };

  const start = async (query: string, image?: string) => {
    setStarting(true);
    setStartFailed(false);
    try {
      const { conversation_id: id } = await createConversation();
      const title = query.length > 60 ? `${query.slice(0, 60)}…` : query;
      const now = new Date().toISOString();
      setPast((prev) => [{ id, conversation_id: id, title, created_at: now, updated_at: now } as ConversationItem, ...prev]);
      setFirst({ id, query, image });
      router.push(`/dashboard?job=${encodeURIComponent(id)}`);
    } catch {
      setStartFailed(true);
    } finally {
      setStarting(false);
    }
  };

  const markFixed = useCallback(() => {
    if (!jobId) return;
    setFixed((prev) => {
      const next = [...new Set([...prev, jobId])];
      writeStore(FIXED_KEY, JSON.stringify(next));
      return next;
    });
  }, [jobId]);

  const remove = async (id: string) => {
    if (!window.confirm(`${t("fx.delete")}?`)) return;
    try {
      await deleteConversation(id);
      setPast((prev) => prev.filter((c) => (c.id || c.conversation_id) !== id));
    } catch (err) {
      console.error("Failed to delete conversation", err);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-dvh grid place-items-center">
        <span className="mx-spin" />
      </div>
    );
  }

  if (jobId) {
    return (
      <ConsoleLayout>
        <FixSession
          key={jobId}
          conversationId={jobId}
          machineId={machineId || null}
          first={first?.id === jobId ? first : null}
          fixed={fixed.includes(jobId)}
          onFixed={markFixed}
        />
      </ConsoleLayout>
    );
  }

  return (
    <ConsoleLayout>
      <div className="fx-start">
        <div className="fx-form">
          <h1 className="mx-h2 mx-title">{t("fx.title")}</h1>
          <AskBox key={prompt} id="problem" big label={t("fx.label")} placeholder={t("fx.hint")} submitLabel={t("fx.get")} busy={starting} initial={prompt} onSubmit={start} />
          {startFailed && (
            <div className="mx-note stop" role="alert">
              <CircleAlert />
              <span>{t("fx.errText")}</span>
            </div>
          )}

          {machines.length > MAX_BUTTONS ? (
            <div className="mx-field">
              <label htmlFor="machine">{t("fx.which")}</label>
              <select id="machine" className="mx-input" value={machineId} onChange={(e) => chooseMachine(e.target.value)}>
                <option value="">{t("fx.any")}</option>
                {machines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <fieldset className="fx-machines">
              <legend>{t("fx.which")}</legend>
              {machines.map((m) => (
                <label key={m.id} className="fx-machine">
                  <input type="radio" name="machine" checked={machineId === m.id} onChange={() => chooseMachine(m.id)} />
                  <span>
                    <b>{m.name}</b>
                    <small>{[m.manufacturer, m.model].filter(Boolean).join(" ")}</small>
                  </span>
                </label>
              ))}
              <label className="fx-machine">
                <input type="radio" name="machine" checked={machineId === ""} onChange={() => chooseMachine("")} />
                <span>
                  <b>{t("fx.any")}</b>
                  <small>{t("fx.anyText")}</small>
                </span>
              </label>
            </fieldset>
          )}

          <div className="fx-examples">
            <span className="mx-muted">{t("fx.examples")}</span>
            {EXAMPLES.map((e) => (
              <button key={e} type="button" className="fx-chip" disabled={starting} onClick={() => start(e)}>
                {e}
              </button>
            ))}
          </div>
        </div>

        <aside className="fx-past" aria-labelledby="past-h">
          <h2 id="past-h" className="mx-h3">
            {t("fx.past")}
          </h2>
          {past.length === 0 ? (
            <p className="mx-muted">{t("fx.pastNone")}</p>
          ) : (
            <ul>
              {past.map((c) => {
                const id = c.id || c.conversation_id;
                const when = c.updated_at ? new Date(c.updated_at).toLocaleDateString(language, { day: "numeric", month: "short" }) : "";
                return (
                  <li key={id}>
                    <Link href={`/dashboard?job=${encodeURIComponent(id)}`}>
                      <span>
                        {c.title || t("fx.untitled")}
                        <small>
                          {fixed.includes(id) ? (
                            <span className="mx-state ok" style={{ fontSize: 14, marginRight: 8 }}>
                              <CircleCheck />
                              {t("fx.fixed")}
                            </span>
                          ) : null}
                          {when}
                        </small>
                      </span>
                    </Link>
                    <button type="button" onClick={() => remove(id)} aria-label={`${t("fx.delete")}: ${c.title || t("fx.untitled")}`}>
                      <Trash2 className="w-[18px] h-[18px]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>
    </ConsoleLayout>
  );
}
