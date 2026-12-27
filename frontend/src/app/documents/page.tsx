"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Upload } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import ManualList from "@/components/admin/ManualList";
import RequireUser from "@/components/common/RequireUser";
import Spinner from "@/components/ui/Spinner";
import { getManuals } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import { machineLabel, useMachines } from "@/lib/machine";
import type { Manual } from "@/lib/types";

const STATES: [string, string][] = [["all", "ui.p.docs.allStatus"], ["completed", "ui.p.docs.completed"], ["busy", "ui.p.docs.processing"], ["failed", "h.notRead"]];

export default function DocumentsPage() {
  return (
    <RequireUser>
      <Documents />
    </RequireUser>
  );
}

function Documents() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { machines } = useMachines();
  const [manuals, setManuals] = useState<Manual[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [machine, setMachine] = useState("");
  const [state, setState] = useState("all");

  const load = useCallback(
    () =>
      getManuals()
        .then((m) => {
          setManuals(m);
          setFailed(false);
        })
        .catch(() => setFailed(true)),
    []
  );
  useEffect(() => {
    load();
  }, [load]);

  const words = q.trim().toLowerCase();
  const list = (manuals ?? []).filter(
    (m) =>
      (!words || `${m.title} ${m.original_filename} ${m.machine_name ?? ""}`.toLowerCase().includes(words)) &&
      (!machine || m.machine_id === machine) &&
      (state === "all" || (state === "busy" ? ["pending", "processing", "reprocessing"].includes(m.processing_status) : m.processing_status === state))
  );
  const filtered = !!words || !!machine || state !== "all";

  return (
    <ConsoleLayout>
      <div className="row justify-between" style={{ gap: 14 }}>
        <div className="col" style={{ gap: 6 }}>
          <h1 className="pt">{t("ui.p.docs.title")}</h1>
          <p className="lead">{t("h.docsP")}</p>
        </div>
        {(user?.role === "admin" || user?.role === "manager") && (
          <Link href="/upload" className="btn btn-s"><Upload aria-hidden="true" />{t("ui.p.upload.tag")}</Link>
        )}
      </div>
      {failed && (
        <p className="err flex items-center gap-3">
          <span className="flex-1">{t("ui.p.status.fail")}</span>
          <button type="button" className="linkb" style={{ color: "inherit" }} onClick={load}>{t("h.tryAgain")}</button>
        </p>
      )}
      {!manuals && !failed && <Spinner label={t("ui.p.docs.loading")} />}
      {manuals && manuals.length === 0 && <p className="card m0 mute">{t("ui.p.docs.noneYet")}</p>}
      {manuals && manuals.length > 0 && (
        <>
          <div className="formgrid">
            <div>
              <label className="lbl" htmlFor="doc-q">{t("ui.p.docs.search").replace(/(…|\.\.\.)$/, "")}</label>
              <input id="doc-q" className="inp" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div>
              <label className="lbl" htmlFor="doc-m">{t("ui.p.docs.machine")}</label>
              <select id="doc-m" className="inp" value={machine} onChange={(e) => setMachine(e.target.value)}>
                <option value="">{t("ui.p.search.allMachines")}</option>
                {machines.map((m) => <option key={m.id} value={m.id}>{machineLabel(m)}</option>)}
              </select>
            </div>
          </div>
          <div className="row" style={{ gap: 8 }}>
            {STATES.map(([v, k]) => (
              <button key={v} type="button" className={`chip${v === state ? " on" : ""}`} aria-pressed={v === state} onClick={() => setState(v)}>{t(k)}</button>
            ))}
          </div>
          {list.length ? (
            <ManualList manuals={list} onRefresh={load} />
          ) : (
            <div className="card col" style={{ gap: 10, alignItems: "flex-start" }}>
              <p className="m0">{t("ui.p.docs.noMatch")}</p>
              {filtered && (
                <button type="button" className="btn btn2 btn-s" onClick={() => { setQ(""); setMachine(""); setState("all"); }}>{t("ui.p.docs.clear")}</button>
              )}
            </div>
          )}
        </>
      )}
    </ConsoleLayout>
  );
}
