"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Copy, RotateCcw } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import RequireUser from "@/components/common/RequireUser";
import { StatusTag } from "@/components/admin/ManualList";
import Spinner from "@/components/ui/Spinner";
import { getManualChunks, getManualDetail, reprocessManual } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import { setMachine } from "@/lib/machine";
import type { Machine, Manual, ManualChunk } from "@/lib/types";

const SIZE = 25;

export default function ManualPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <RequireUser>
      <ConsoleLayout>
        <ManualView id={id} />
      </ConsoleLayout>
    </RequireUser>
  );
}

function ManualView({ id }: { id: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const [manual, setManual] = useState<(Manual & { machine?: Machine }) | null>(null);
  const [state, setState] = useState<"wait" | "ok" | "none">("wait");
  const [chunks, setChunks] = useState<ManualChunk[] | null>(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [typed, setTyped] = useState("");
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      getManualDetail(id)
        .then((m) => {
          setManual(m);
          setState("ok");
        })
        .catch(() => setState("none")),
    [id]
  );
  useEffect(() => {
    load();
  }, [load]);

  const reading = !!manual && ["pending", "processing", "reprocessing"].includes(manual.processing_status);
  useEffect(() => {
    if (!reading) return;
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [reading, load]);

  // Wait until typing stops before asking the server
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(typed.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [typed]);

  useEffect(() => {
    let live = true;
    getManualChunks(id, page, SIZE, q)
      .then((r) => {
        if (!live) return;
        setChunks(r.chunks);
        setTotal(r.total_chunks);
      })
      .catch(() => live && setChunks([]));
    return () => {
      live = false;
    };
  }, [id, page, q, reading]);

  if (state === "wait") return <Spinner label={t("ui.p.doc.loading")} />;
  if (state === "none" || !manual)
    return (
      <div className="col" style={{ gap: 14, alignItems: "flex-start" }}>
        <h1 className="pt">{t("ui.p.doc.notFound")}</h1>
        <p className="lead">{t("ui.p.doc.notFoundText")}</p>
        <Link href="/documents" className="btn">{t("ui.p.doc.back")}</Link>
      </div>
    );

  const m = manual.machine;
  const facts: [string, string | number | null | undefined][] = [
    ["ui.p.doc.machine", m?.name ?? manual.machine_name],
    ["ui.p.doc.model", m?.model],
    ["ui.p.doc.maker", m?.manufacturer],
    ["ui.p.doc.category", m?.category],
    ["ui.p.docs.pages", manual.page_count],
    ["ui.p.upload.edition", manual.version],
  ];
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const again = async () => {
    if (!window.confirm(t("ui.p.doc.confirm"))) return;
    setError("");
    try {
      await reprocessManual(id);
      setManual({ ...manual, processing_status: "reprocessing" });
    } catch {
      setError(t("ui.p.doc.reFail"));
    }
  };
  const copy = async (c: ManualChunk) => {
    try {
      await navigator.clipboard.writeText(c.content);
      setCopied(c.id);
      setTimeout(() => setCopied(""), 2000);
    } catch {}
  };

  return (
    <>
      <Link href="/documents" className="linkb flex items-center gap-2" style={{ alignSelf: "flex-start" }}><ArrowLeft size={20} aria-hidden="true" />{t("ui.p.doc.back")}</Link>
      <section className="card col" style={{ gap: 16 }}>
        <div><StatusTag manual={manual} /></div>
        <h1 className="pt" style={{ fontSize: "clamp(24px, 3vw, 34px)", overflowWrap: "anywhere" }}>{manual.title}</h1>
        <dl className="factgrid">
          {facts.filter(([, v]) => v).map(([k, v]) => (
            <div key={k}><dt className="mute small-t">{t(k)}</dt><dd style={{ margin: 0, fontWeight: 600, overflowWrap: "anywhere" }}>{v}</dd></div>
          ))}
        </dl>
        {manual.processing_status === "failed" && <p className="err">{t("h.couldNot")}</p>}
        {error && <p className="err" role="alert">{error}</p>}
        <div className="cta">
          <button type="button" className="btn" disabled={manual.processing_status !== "completed"} onClick={() => { if (manual.machine_id) setMachine(manual.machine_id); router.push("/fix"); }}>
            {t("ui.p.doc.troubleshoot")} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />
          </button>
          {(user?.role === "admin" || user?.role === "manager") && (
            <button type="button" className="btn btn2" disabled={reading} onClick={again}><RotateCcw aria-hidden="true" />{t(reading ? "ui.p.doc.reprocessing" : "ui.p.doc.reprocess")}</button>
          )}
        </div>
      </section>

      <div>
        <label className="lbl" htmlFor="in-q">{t("ui.p.doc.search").replace(/(…|\.\.\.)$/, "")}</label>
        <input id="in-q" className="inp" type="search" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </div>
      {!chunks ? (
        <Spinner label={t("ui.p.doc.chunksLoading")} />
      ) : chunks.length === 0 ? (
        <p className="card m0 mute">{t(q ? "ui.p.doc.noChunkMatch" : "ui.p.doc.noChunkYet")}</p>
      ) : (
        <ul className="plain col" style={{ gap: 10 }}>
          {chunks.map((c) => (
            <li key={c.id} className="card col" style={{ gap: 8, borderRadius: 20, padding: "14px 18px" }}>
              <div className="flex items-center gap-2">
                <div className="row flex-1 min-w-0" style={{ gap: 8 }}>
                  {c.page_start !== undefined && c.page_start !== null && <span className="tag">{t("h.page")} {c.page_start}{c.page_end && c.page_end !== c.page_start ? `–${c.page_end}` : ""}</span>}
                  {(c.error_codes_present ?? []).slice(0, 6).map((e) => <span key={e} className="tag wait">{e}</span>)}
                </div>
                <button type="button" className="icb" onClick={() => copy(c)} aria-label={t(copied === c.id ? "ui.p.search.copied" : "ui.p.doc.copy")}>{copied === c.id ? <Check size={20} className="tick" aria-hidden="true" /> : <Copy size={20} strokeWidth={1.8} aria-hidden="true" />}</button>
              </div>
              {c.section_path && <b style={{ fontWeight: 600, lineHeight: 1.35 }}>{c.section_path}</b>}
              <LongText text={c.content} />
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="btn btn2 btn-s" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft aria-hidden="true" />{t("ui.p.doc.prev")}</button>
          <span className="mute">{page} / {pages}</span>
          <button type="button" className="btn btn2 btn-s" disabled={page >= pages} onClick={() => setPage(page + 1)}>{t("ui.p.doc.next")}<ChevronRight aria-hidden="true" /></button>
        </div>
      )}
    </>
  );
}

function LongText({ text }: { text: string }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const long = text.length > 420;
  return (
    <>
      <p className="m0" style={{ fontSize: 16, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{open || !long ? text : `${text.slice(0, 380).trimEnd()}…`}</p>
      {long && <button type="button" className="linkb" style={{ alignSelf: "flex-start" }} aria-expanded={open} onClick={() => setOpen(!open)}>{t(open ? "h.less" : "h.readMore")}</button>}
    </>
  );
}
