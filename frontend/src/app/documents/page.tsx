"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CircleAlert, FileUp, RotateCw, Search, Trash2 } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import ManualState from "@/components/console/ManualState";
import PageHead from "@/components/console/PageHead";
import { getManuals, getMachines, deleteManual, reprocessManual } from "@/lib/api";
import type { Manual, Machine } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

export default function DocumentsPage() {
  const { t } = useLanguage();
  const [manuals, setManuals] = useState<Manual[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [machine, setMachine] = useState("");
  const [status, setStatus] = useState("");
  const [working, setWorking] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [a, b] = await Promise.all([getManuals(), getMachines()]);
      setManuals(a);
      setMachines(b);
    } catch (err: unknown) {
      console.error("Failed to load manuals:", err);
      setError(t("fx.errText"));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (id: string, question: string, failText: string, job: () => Promise<void>) => {
    if (!window.confirm(question)) return;
    setWorking(id);
    setError("");
    try {
      await job();
    } catch {
      setError(failText);
    } finally {
      setWorking(null);
    }
  };

  const shown = useMemo(() => {
    const q = search.toLowerCase();
    return manuals.filter(
      (m) =>
        [m.title, m.original_filename, m.machine_name].some((v) => v?.toLowerCase().includes(q)) &&
        (!machine || m.machine_id === machine) &&
        (!status || m.processing_status === status)
    );
  }, [manuals, search, machine, status]);

  const filtered = Boolean(search || machine || status);

  return (
    <ConsoleLayout>
      <PageHead title={t("ui.p.docs.title")}>
        <Link href="/upload" className="mx-btn mx-btn-primary">
          <FileUp />
          {t("ui.p.docs.upload")}
        </Link>
      </PageHead>

      <div className="mx-filters">
        <div className="mx-search">
          <Search />
          <input type="search" className="mx-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ui.p.docs.search")} aria-label={t("ui.p.docs.search")} />
        </div>
        <select className="mx-input" value={machine} onChange={(e) => setMachine(e.target.value)} aria-label={t("ui.p.docs.machine")}>
          <option value="">{t("ui.p.search.allMachines")}</option>
          {machines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <select className="mx-input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("ui.p.docs.status")}>
          <option value="">{t("ui.p.docs.allStatus")}</option>
          <option value="completed">{t("ui.p.docs.completed")}</option>
          <option value="processing">{t("ui.p.docs.processing")}</option>
          <option value="failed">{t("ui.p.docs.failed")}</option>
        </select>
      </div>

      {error && (
        <div className="mx-note stop mb-4" role="alert">
          <CircleAlert />
          <span>
            {error}{" "}
            <button type="button" className="mx-link" style={{ color: "inherit" }} onClick={load}>
              {t("fx.retry")}
            </button>
          </span>
        </div>
      )}

      {loading && manuals.length === 0 ? (
        <div className="mx-card mx-empty" role="status">
          <span className="mx-spin" />
          {t("ui.p.docs.loading")}
        </div>
      ) : shown.length === 0 && !error ? (
        <div className="mx-card mx-empty">
          <b>{t("ui.p.docs.none")}</b>
          <span className="mx-muted">{t(filtered ? "ui.p.docs.noMatch" : "ui.p.docs.noneYet")}</span>
          {filtered && (
            <button type="button" className="mx-btn mx-btn-secondary" onClick={() => { setSearch(""); setMachine(""); setStatus(""); }}>
              {t("ui.p.docs.clear")}
            </button>
          )}
        </div>
      ) : (
        <ul className="mx-rows">
          {shown.map((m) => (
            <li key={m.id}>
              <div className="grow">
                <Link href={`/documents/${m.id}`}>{m.title}</Link>
                <span className="block mx-muted">
                  {m.machine_name || t("ui.p.docs.unassigned")}
                  {m.page_count ? `, ${t("doc.pagesN").replace("{n}", String(m.page_count))}` : ""}
                </span>
              </div>
              <ManualState status={m.processing_status} />
              <div className="flex gap-2">
                <button
                  type="button"
                  className="mx-icon-btn"
                  disabled={working === m.id}
                  title={t("ui.p.docs.reTitle")}
                  aria-label={`${t("ui.p.docs.reTitle")}: ${m.title}`}
                  onClick={() =>
                    act(m.id, t("ui.p.doc.confirm"), t("ui.p.docs.reFail"), async () => {
                      await reprocessManual(m.id);
                      setManuals((prev) => prev.map((x) => (x.id === m.id ? { ...x, processing_status: "reprocessing" } : x)));
                    })
                  }
                >
                  <RotateCw />
                </button>
                <button
                  type="button"
                  className="mx-icon-btn"
                  disabled={working === m.id}
                  title={t("ui.p.docs.del")}
                  aria-label={`${t("ui.p.docs.del")}: ${m.title}`}
                  onClick={() =>
                    act(m.id, `${m.title}\n\n${t("doc.confirmDel")}`, t("ui.p.docs.delFail"), async () => {
                      await deleteManual(m.id);
                      setManuals((prev) => prev.filter((x) => x.id !== m.id));
                    })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </ConsoleLayout>
  );
}
