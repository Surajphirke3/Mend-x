"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Check, CircleAlert, SlidersHorizontal, Trash2, Upload, User as UserIcon, Wrench } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import RequireUser from "@/components/common/RequireUser";
import ManualList from "@/components/admin/ManualList";
import MachineForm from "@/components/admin/MachineForm";
import SystemParts from "@/components/common/SystemParts";
import Spinner from "@/components/ui/Spinner";
import { approveUser, deactivateMachine, declineUser, getManuals, getUsers, reprocessManual } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import { machineLabel, reloadMachines, useMachines } from "@/lib/machine";
import type { Machine, Manual, User } from "@/lib/types";

const TABS = ["h.overview", "ui.tab.manuals", "h.machines", "h.people"];
const TINT = ["", "sky", "honey", "sage"];

export default function AdminPage() {
  return (
    <RequireUser roles={["admin"]}>
      <Admin />
    </RequireUser>
  );
}

function Admin() {
  const { t } = useLanguage();
  const { machines, ready } = useMachines();
  const [tab, setTab] = useState(0);
  const [manuals, setManuals] = useState<Manual[] | null>(null);
  const [users, setUsers] = useState<User[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [deciding, setDeciding] = useState("");

  const load = useCallback(async () => {
    try {
      const [m, u] = await Promise.all([getManuals(), getUsers()]);
      setManuals(m);
      setUsers(u);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const remove = async (m: Machine) => {
    if (!window.confirm(`${machineLabel(m)}\n\n${t("h.delMachine")}`)) return;
    setError("");
    try {
      await deactivateMachine(m.id);
      await reloadMachines();
    } catch {
      setError(t("ui.p.docs.delFail"));
    }
  };
  const again = async (m: Manual) => {
    setError("");
    try {
      await reprocessManual(m.id);
      await load();
    } catch {
      setError(t("ui.p.docs.reFail"));
    }
  };

  const decide = async (u: User, ok: boolean) => {
    const ask = ok ? (u.role === "admin" ? "h.approveAsk" : "") : "h.declineAsk";
    if (ask && !window.confirm(`${u.full_name || u.email}\n${u.email}\n\n${t(ask)}`)) return;
    setError("");
    setDeciding(u.id);
    try {
      await (ok ? approveUser(u.id) : declineUser(u.id));
    } catch {
      setError(t("h.actFail"));
    }
    // Load again either way: another admin may already have answered
    await load();
    setDeciding("");
  };

  const waiting = (users ?? []).filter((u) => u.waiting);
  const bad = (manuals ?? []).filter((m) => m.processing_status === "failed");
  const bare = manuals ? machines.filter((x) => !manuals.some((m) => m.machine_id === x.id)) : [];
  const counts = [0, manuals?.length, ready ? machines.length : undefined, users && users.length - waiting.length];

  return (
    <ConsoleLayout>
      <h1 className="pt">{t("ui.p.login.tabAdmin")}</h1>
      <div className="row" style={{ gap: 8 }} role="group" aria-label={t("ui.p.login.tabAdmin")}>
        {TABS.map((k, i) => (
          <button key={k} type="button" className={`chip${i === tab ? " on" : ""}`} aria-pressed={i === tab} onClick={() => setTab(i)}>{t(k)}{i === 3 && waiting.length > 0 && <span className="tag wait">{waiting.length}</span>}</button>
        ))}
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      {failed && (
        <p className="err flex items-center gap-3">
          <span className="flex-1">{t("ui.p.status.fail")}</span>
          <button type="button" className="linkb" style={{ color: "inherit" }} onClick={load}>{t("h.tryAgain")}</button>
        </p>
      )}
      {!manuals && !failed && <Spinner label={t("h.loading")} />}

      {manuals && tab === 0 && (
        <div className="col in" style={{ gap: 18 }}>
          <div className="tiles3">
            {[1, 2, 3].map((i) => (
              <button key={i} type="button" className={`tile ${TINT[i]}`} onClick={() => setTab(i)}>
                <span style={{ display: "block", fontSize: "clamp(34px, 5vw, 52px)", lineHeight: 1.05, fontWeight: 700 }}>{counts[i] ?? "–"}</span>
                <span style={{ fontSize: 16, overflowWrap: "anywhere" }}>{t(TABS[i])}</span>
              </button>
            ))}
          </div>
          <div className="two">
            <section className="card">
              <h2 className="h3" style={{ marginBottom: 14 }}>{t("h.attention")}</h2>
              <ul className="list">
                {waiting.length > 0 && (
                  <li style={{ flexWrap: "wrap" }}>
                    <span className="ic ic-s sage"><UserIcon aria-hidden="true" /></span>
                    <span style={{ flex: "1 1 180px", minWidth: 0 }}>
                      <b className="clamp2" style={{ fontWeight: 600 }}>{waiting.map((u) => u.full_name || u.email).join(", ")}</b>
                      <span className="mute small-t" style={{ display: "block" }}>{t("h.wants")}</span>
                    </span>
                    <button type="button" className="btn btn-s" onClick={() => setTab(3)}>{t("h.people")}</button>
                  </li>
                )}
                {bare.map((m) => (
                  <li key={m.id} style={{ flexWrap: "wrap" }}>
                    <span className="ic ic-s honey"><Upload aria-hidden="true" /></span>
                    <span style={{ flex: "1 1 180px", minWidth: 0 }}>
                      <b style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{machineLabel(m)}</b>
                      <span className="mute small-t" style={{ display: "block" }}>{t("h.noManualYet")}</span>
                    </span>
                    <Link href={`/upload?machine=${m.id}`} className="btn btn-s">{t("h.add")}</Link>
                  </li>
                ))}
                {bad.map((m) => (
                  <li key={m.id} style={{ flexWrap: "wrap" }}>
                    <span className="ic ic-s coral"><BookOpen aria-hidden="true" /></span>
                    <span style={{ flex: "1 1 180px", minWidth: 0 }}>
                      <b style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{m.title}</b>
                      <span className="mute small-t" style={{ display: "block" }}>{t("h.couldNot")}</span>
                    </span>
                    <button type="button" className="btn btn2 btn-s" onClick={() => again(m)}>{t("ui.p.docs.reprocess")}</button>
                  </li>
                ))}
                {bare.length + bad.length + waiting.length === 0 && (
                  <li style={{ color: "var(--done-i)", fontWeight: 600 }}><Check size={22} aria-hidden="true" />{t("h.allGood")}</li>
                )}
              </ul>
            </section>
            <div className="col" style={{ gap: 14 }}>
              <section className="card">
                <h2 className="h3" style={{ marginBottom: 14 }}>{t("h.isWorking")}</h2>
                <SystemParts />
              </section>
              <div className="tiles2">
                <Link href="/upload" className="tile col" style={{ gap: 14 }}><span className="ic ic-s"><Upload aria-hidden="true" /></span>{t("ui.p.upload.tag")}</Link>
                <Link href="/dashboard" className="tile col" style={{ gap: 14 }}><span className="ic ic-s honey"><Wrench aria-hidden="true" /></span>{t("h.techView")}</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {manuals && tab === 1 && (
        <div className="col in" style={{ gap: 14 }}>
          <Link href="/upload" className="btn btn-s" style={{ alignSelf: "flex-start" }}><Upload aria-hidden="true" />{t("ui.p.upload.tag")}</Link>
          {manuals.length ? <ManualList manuals={manuals} onRefresh={load} /> : <p className="card m0 mute">{t("ui.p.docs.noneYet")}</p>}
        </div>
      )}

      {manuals && tab === 2 && (
        <div className="col in" style={{ gap: 14 }}>
          <MachineForm onCreated={reloadMachines} />
          <ul className="plain cards">
            {machines.map((m) => {
              const has = manuals.some((x) => x.machine_id === m.id && x.processing_status === "completed");
              return (
                <li key={m.id} style={{ alignItems: "center", padding: 16 }}>
                  <span className="ic ic-s honey"><SlidersHorizontal aria-hidden="true" /></span>
                  <span className="flex-1 min-w-0">
                    <b style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{machineLabel(m)}</b>
                    <span className="mute small-t" style={{ display: "block" }}>{[m.model, m.category].filter(Boolean).join(" · ")}</span>
                    <span className={`tag ${has ? "ok" : "wait"}`} style={{ marginTop: 6 }}>{t(has ? "h.manualReady" : "h.noManual")}</span>
                  </span>
                  <button type="button" className="icb danger" aria-label={`${t("h.delete")}: ${machineLabel(m)}`} onClick={() => remove(m)}><Trash2 size={20} strokeWidth={1.8} aria-hidden="true" /></button>
                </li>
              );
            })}
          </ul>
          {ready && machines.length === 0 && <p className="card m0 mute">{t("h.noMachines")}</p>}
        </div>
      )}

      {users && tab === 3 && (
        <div className="col in" style={{ gap: 14 }}>
        {waiting.map((u) => (
          <section key={u.id} className="card col" style={{ gap: 14, opacity: deciding === u.id ? 0.5 : 1 }}>
            <div className="flex items-start gap-4">
              <span className={`ic ic-s ${u.role === "admin" ? "honey" : "sage"}`}><UserIcon aria-hidden="true" /></span>
              <div className="min-w-0">
                <h2 className="h3" style={{ overflowWrap: "anywhere" }}>{u.full_name || u.email}</h2>
                <p className="mute small-t m0" style={{ overflowWrap: "anywhere" }}>{u.email}</p>
                <p style={{ margin: "6px 0 0" }}>{u.role === "admin" ? t("h.wantsAdmin") : `${t("h.wants")} · ${t("h.role.technician")}`}</p>
              </div>
            </div>
            <div className="row" style={{ gap: 10 }}>
              <button type="button" className="btn btn-s" disabled={!!deciding} onClick={() => decide(u, true)}><Check aria-hidden="true" />{t("h.approve")}</button>
              <button type="button" className="btn btn2 btn-s" disabled={!!deciding} onClick={() => decide(u, false)}>{t("h.decline")}</button>
            </div>
          </section>
        ))}
        <ul className="plain cards">
          {users.filter((u) => !u.waiting).map((u) => (
            <li key={u.id} style={{ alignItems: "center", padding: 16 }}>
              <span className="ic ic-s sage"><UserIcon aria-hidden="true" /></span>
              <span className="flex-1 min-w-0">
                <b style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{u.full_name || u.email}</b>
                <span className="mute small-t" style={{ display: "block", overflowWrap: "anywhere" }}>{u.email}</span>
              </span>
              <span className="col" style={{ gap: 6, alignItems: "flex-end" }}>
                <span className="tag">{t(`h.role.${u.role}`)}</span>
                {!u.is_active && <span className="tag bad">{t("h.off")}</span>}
              </span>
            </li>
          ))}
          {users.length === 0 && <li><CircleAlert aria-hidden="true" />{t("h.noPeople")}</li>}
        </ul>
        </div>
      )}
    </ConsoleLayout>
  );
}
