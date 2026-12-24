"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { ArrowLeft, CircleAlert, Copy, RotateCw, Search, Wrench } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import ManualState from "@/components/console/ManualState";
import PageHead from "@/components/console/PageHead";
import { getManualDetail, getManualChunks, reprocessManual } from "@/lib/api";
import type { Manual, Machine, ManualChunk } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

const PAGE_SIZE = 25;

export default function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useLanguage();
  const { id } = use(params);
  const [manual, setManual] = useState<(Manual & { machine?: Machine }) | null>(null);
  const [chunks, setChunks] = useState<ManualChunk[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [chunksLoading, setChunksLoading] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    getManualDetail(id)
      .then(setManual)
      .catch((err) => console.error("Failed to load manual:", err))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    let current = true;
    setChunksLoading(true);
    getManualChunks(id, page, PAGE_SIZE, search)
      .then((res) => {
        if (!current) return;
        setChunks(res.chunks);
        setTotal(res.total_chunks);
      })
      .catch((err) => console.error("Failed to load sections:", err))
      .finally(() => current && setChunksLoading(false));
    return () => {
      current = false;
    };
  }, [id, page, search]);

  const copy = (c: ManualChunk) => {
    navigator.clipboard.writeText(c.content);
    setCopied(c.id);
    setTimeout(() => setCopied(null), 2000);
  };

  const readAgain = async () => {
    if (!window.confirm(t("ui.p.doc.confirm"))) return;
    setError("");
    try {
      await reprocessManual(id);
      setManual((m) => m && { ...m, processing_status: "reprocessing" });
    } catch {
      setError(t("ui.p.doc.reFail"));
    }
  };

  const back = (
    <Link href="/documents" className="mx-btn mx-btn-quiet mb-4" style={{ marginLeft: -12 }}>
      <ArrowLeft />
      {t("ui.p.doc.back")}
    </Link>
  );

  if (loading || !manual) {
    return (
      <ConsoleLayout>
        {back}
        <div className="mx-card mx-empty" role="status">
          {loading ? <span className="mx-spin" /> : <b>{t("ui.p.doc.notFound")}</b>}
          {t(loading ? "ui.p.doc.loading" : "ui.p.doc.notFoundText")}
        </div>
      </ConsoleLayout>
    );
  }

  const machineId = manual.machine_id ?? manual.machine?.id;
  const machineName = manual.machine_name ?? manual.machine?.name;
  const pages = Math.ceil(total / PAGE_SIZE);

  return (
    <ConsoleLayout>
      {back}
      <PageHead
        title={manual.title}
        lead={[machineName, manual.page_count && t("doc.pagesN").replace("{n}", String(manual.page_count))].filter(Boolean).join(", ")}
      >
        <button type="button" className="mx-btn mx-btn-secondary" onClick={readAgain} disabled={manual.processing_status === "reprocessing"}>
          <RotateCw />
          {t("ui.p.doc.reprocess")}
        </button>
        <Link href={`/dashboard${machineId ? `?machine=${encodeURIComponent(machineId)}` : ""}`} className="mx-btn mx-btn-primary">
          <Wrench />
          {t("ui.p.doc.troubleshoot")}
        </Link>
      </PageHead>

      {error && (
        <div className="mx-note stop mb-4" role="alert">
          <CircleAlert />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="mx-search" style={{ flex: "1 1 280px" }}>
          <Search />
          <input
            type="search"
            className="mx-input"
            value={search}
            placeholder={t("ui.p.doc.search")}
            aria-label={t("ui.p.doc.search")}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <ManualState status={manual.processing_status} />
      </div>

      {chunks.length === 0 ? (
        <div className="mx-card mx-empty" role="status">
          {chunksLoading ? <span className="mx-spin" /> : null}
          {t(chunksLoading ? "ui.p.doc.chunksLoading" : search ? "ui.p.doc.noChunkMatch" : "ui.p.doc.noChunkYet")}
        </div>
      ) : (
        <ul className="mx-rows" style={{ opacity: chunksLoading ? 0.6 : 1 }}>
          {chunks.map((c) => (
            <li key={c.id} style={{ alignItems: "flex-start" }}>
              <div className="grow">
                <b>{c.page_start ? t("doc.pageN").replace("{n}", String(c.page_start)) : `#${c.chunk_index + 1}`}</b>
                {c.section_path && <span className="block mx-muted">{c.section_path}</span>}
                <p style={{ margin: "8px 0 0", maxWidth: "68ch", whiteSpace: "pre-wrap" }}>{c.content}</p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {c.error_codes_present?.map((e) => (
                  <span key={e} className="mx-lcd">
                    {e}
                  </span>
                ))}
                <button type="button" className="mx-btn mx-btn-quiet" onClick={() => copy(c)}>
                  <Copy />
                  <span aria-live="polite">{t(copied === c.id ? "fx.copied" : "ui.p.doc.copy")}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between gap-4 mt-5">
          <button type="button" className="mx-btn mx-btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            {t("ui.p.doc.prev")}
          </button>
          <span className="mx-muted">
            {page} / {pages}
          </span>
          <button type="button" className="mx-btn mx-btn-secondary" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            {t("ui.p.doc.next")}
          </button>
        </div>
      )}
    </ConsoleLayout>
  );
}
