"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, BookOpen, Check, ChevronRight, ListChecks, Lock, Search, SlidersHorizontal, Trash2, Wrench } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import MachinePicker from "@/components/common/MachinePicker";
import MachineArt from "@/components/common/MachineArt";
import RequireUser from "@/components/common/RequireUser";
import Spinner from "@/components/ui/Spinner";
import { deleteConversation, getManuals, listConversations, type ConversationItem } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import { machineLabel, useMachines } from "@/lib/machine";
import { getTicks, type Ticks } from "@/lib/ticks";
import type { Manual } from "@/lib/types";

const TILES = [
  { href: "/documents", k: "ui.tab.manuals", icon: BookOpen, tint: "sky" },
  { href: "/search", k: "ui.p.search.title", icon: Search, tint: "honey" },
  { href: "/status", k: "ui.p.status.title", icon: Activity, tint: "sage" },
  { href: "/help", k: "ui.p.help.title", icon: ListChecks, tint: "sky" },
];
/** Title the server gives to a chat in which nothing was asked. */
const EMPTY_TITLE = "Diagnostic Session";

export default function DashboardPage() {
  return (
    <RequireUser>
      <Dashboard />
    </RequireUser>
  );
}

function Dashboard() {
  const { t, language } = useLanguage();
  const { machines, machine } = useMachines();
  const [asked, setAsked] = useState<ConversationItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [all, setAll] = useState(false);
  const [manuals, setManuals] = useState<Manual[] | null>(null);
  const [ticks, setTicks] = useState<Ticks | null>(null);

  useEffect(() => {
    listConversations()
      .then((c) => {
        const real = c.filter((x) => x.title && x.title !== EMPTY_TITLE);
        setAsked(real);
        if (real[0]) setTicks(getTicks(real[0].conversation_id));
      })
      .catch(() => {
        setAsked([]);
        setFailed(true);
      });
    getManuals().then(setManuals).catch(() => {});
  }, []);

  const last = asked?.[0];
  const where = (c: ConversationItem) => {
    const m = machines.find((x) => x.id === c.machine_id);
    const d = new Date(c.updated_at.replace(" ", "T"));
    return [m && machineLabel(m), Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(language, { day: "numeric", month: "short" })].filter(Boolean).join(" · ");
  };
  const remove = async (c: ConversationItem) => {
    if (!window.confirm(t("h.delAsk"))) return;
    try {
      await deleteConversation(c.conversation_id);
      const rest = (asked ?? []).filter((x) => x.conversation_id !== c.conversation_id);
      setAsked(rest);
      setTicks(rest[0] ? getTicks(rest[0].conversation_id) : null);
    } catch {
      window.alert(t("ui.p.docs.delFail"));
    }
  };

  const mine = machine && manuals?.filter((m) => m.machine_id === machine.id);
  const hasManual = mine?.some((m) => m.processing_status === "completed");
  const reading = mine?.some((m) => ["pending", "processing", "reprocessing"].includes(m.processing_status));
  const doneCount = ticks ? (ticks.done[ticks.last]?.length ?? 0) : 0;

  return (
    <ConsoleLayout>
      <section className="dash-hero">
        <div className="col" style={{ gap: 14, alignItems: "flex-start" }}>
          <h1 className="pt">{t("h.needFix")}</h1>
          <p className="m0" style={{ fontSize: 18, color: "#dce8f1" }}>{t("ui.home.flow1")}</p>
          <Link href="/fix" className="btn btn3" style={{ marginTop: 4 }}>
            {t("ui.fix")} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />
          </Link>
        </div>
        <div className="dash-art"><MachineArt decorative /></div>
      </section>

      <div className="two">
        <section className="card col" style={{ gap: 16 }}>
          <h2 className="h3">{t("h.carryOn")}</h2>
          {!asked ? (
            <Spinner />
          ) : last ? (
            <>
              <div className="flex items-center gap-4">
                <span className="ic honey"><Wrench aria-hidden="true" /></span>
                <div className="min-w-0">
                  <b style={{ display: "block", fontSize: 18, lineHeight: 1.35, overflowWrap: "anywhere" }}>{last.title}</b>
                  <span className="mute small-t">{where(last)}</span>
                </div>
              </div>
              {ticks && ticks.total > 0 && (
                <div>
                  <p style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 600 }}>{t("h.stepsDone").replace("{a}", String(doneCount)).replace("{b}", String(ticks.total))}</p>
                  <div className="flex" style={{ gap: 6 }} aria-hidden="true">
                    {Array.from({ length: ticks.total }, (_, i) => (
                      <i key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < doneCount ? "var(--done)" : "var(--num)" }} />
                    ))}
                  </div>
                </div>
              )}
              <Link href={`/fix?c=${last.conversation_id}`} className="btn">
                {t("h.continue")} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />
              </Link>
            </>
          ) : (
            <p className="mute m0">{t(failed ? "ui.p.status.fail" : "h.noAsked")}</p>
          )}
        </section>

        <div className="col" style={{ gap: 18 }}>
          <section className="card col" style={{ gap: 14 }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="h3">{t("h.yourMachine")}</h2>
              <MachinePicker plain label={t(machine ? "h.change" : "h.pick")} />
            </div>
            <div className="flex items-center gap-4">
              <span className="ic"><SlidersHorizontal aria-hidden="true" /></span>
              <div className="min-w-0">
                <b style={{ fontSize: 18, lineHeight: 1.35, overflowWrap: "anywhere" }}>{machine ? machineLabel(machine) : t("ui.p.search.allMachines")}</b>
                <div className="small-t" style={{ fontWeight: 600 }}>
                  {!machine ? (
                    <span className="mute" style={{ fontWeight: 400 }}>{t("ui.home.feat2")}</span>
                  ) : hasManual ? (
                    <span className="flex items-center gap-2" style={{ color: "var(--done-i)" }}><Check size={18} aria-hidden="true" />{t("h.manualReady")}</span>
                  ) : manuals ? (
                    <span style={{ color: "var(--honey-i)" }}>{t(reading ? "ui.p.docs.processing" : "h.noManual")}</span>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
          <p className="note" style={{ borderRadius: 24, padding: "18px 22px", alignItems: "center" }}>
            <Lock size={22} style={{ flex: "none" }} aria-hidden="true" />
            {t("h.lockFirst")}
          </p>
        </div>
      </div>

      <nav className="tiles4" aria-label={t("h.dashboard")}>
        {TILES.map(({ href, k, icon: Icon, tint }) => (
          <Link key={href} href={href} className="tile col" style={{ gap: 14 }}>
            <span className={`ic ic-s ${tint}`}><Icon aria-hidden="true" /></span>
            {t(k)}
          </Link>
        ))}
      </nav>

      {asked && asked.length > 0 && (
        <section className="card">
          <h2 className="h3">{t("h.lastQ")}</h2>
          <ul className="list" style={{ marginTop: 14 }}>
            {(all ? asked : asked.slice(0, 5)).map((c) => (
              <li key={c.conversation_id} style={{ padding: "6px 0", gap: 4 }}>
                <Link href={`/fix?c=${c.conversation_id}`} className="rowlink flex items-center flex-1 min-w-0" style={{ gap: 10, minHeight: 56, padding: "4px 8px", borderRadius: 14, color: "var(--ink)", textDecoration: "none" }}>
                  <span className="flex-1 min-w-0">
                    <b className="clamp2" style={{ fontWeight: 600, lineHeight: 1.35 }}>{c.title}</b>
                    <span className="mute small-t">{where(c)}</span>
                  </span>
                  <ChevronRight size={20} style={{ flex: "none" }} aria-hidden="true" />
                </Link>
                <button type="button" className="icb danger" onClick={() => remove(c)} aria-label={`${t("h.delete")}: ${c.title}`}>
                  <Trash2 size={20} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {!all && asked.length > 5 && <button type="button" className="linkb" onClick={() => setAll(true)}>{t("h.showAll")}</button>}
        </section>
      )}
    </ConsoleLayout>
  );
}
