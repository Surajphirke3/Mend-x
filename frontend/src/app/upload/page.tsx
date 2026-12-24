"use client";

import React, { useState, useEffect, DragEvent, ChangeEvent } from "react";
import Link from "next/link";
import { CircleAlert, CircleCheck, FileText, FileUp } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import PageHead from "@/components/console/PageHead";
import {
  getMachines,
  uploadManual,
  getManualStatus,
  extractManualMetadata,
  type ExtractedManualMetadata,
} from "@/lib/api";
import type { Machine } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

const MANUAL_TYPES = ["service", "operator", "parts", "installation", "schematic", "troubleshooting"];

// Stage text lives in the translation file (ui.p.upload.s1t … s6t).
const INGESTION_STAGES = [1, 2, 3, 4, 5, 6].map((n) => ({ title: `ui.p.upload.s${n}t` }));

export default function UploadPage() {
  const { t } = useLanguage();
  const [machines, setMachines] = useState<Machine[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [autoMeta, setAutoMeta] = useState<ExtractedManualMetadata | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [machineId, setMachineId] = useState("");
  const [manualType, setManualType] = useState("service");
  const [version, setVersion] = useState("");

  // Ingestion State
  const [uploading, setUploading] = useState(false);
  const [activeStage, setActiveStage] = useState(0);
  const [createdManualId, setCreatedManualId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [progressPct, setProgressPct] = useState(0);
  const [pagesProcessed, setPagesProcessed] = useState(0);

  useEffect(() => {
    getMachines().then(setMachines).catch(console.error);
  }, []);

  // Poll manual status when uploaded
  useEffect(() => {
    if (!createdManualId || activeStage >= 6) return;

    const timer = setInterval(async () => {
      try {
        const stat = await getManualStatus(createdManualId);
        if (typeof stat.progress_pct === "number") setProgressPct(stat.progress_pct);
        if (typeof stat.pages_processed === "number") setPagesProcessed(stat.pages_processed);

        if (stat.processing_status === "completed") {
          setActiveStage(6);
          setProgressPct(100);
          clearInterval(timer);
        } else if (stat.processing_status === "processing" || stat.processing_status === "reprocessing") {
          const progress = stat.progress_pct || 0;
          if (progress < 25) setActiveStage(2);
          else if (progress < 35) setActiveStage(3);
          else if (progress < 85) setActiveStage(4);
          else setActiveStage(5);
        } else if (stat.processing_status === "failed") {
          setErrorMsg(stat.error_message || t("ui.p.upload.failProc"));
          setUploading(false);
          setActiveStage(0);
          setCreatedManualId(null);
          clearInterval(timer);
        }
      } catch {
        // keep polling
      }
    }, 1500);

    return () => clearInterval(timer);
  }, [createdManualId, activeStage]);

  const handleFileProcess = async (selectedFile: File) => {
    if (!selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg(t("ui.p.upload.onlyPdf"));
      return;
    }
    setErrorMsg("");
    setFile(selectedFile);
    setAutoMeta(null);
    setExtracting(true);

    try {
      const meta = await extractManualMetadata(selectedFile);
      setAutoMeta(meta);
      if (meta.title && !title) setTitle(meta.title);
      if (meta.version && !version) setVersion(meta.version);
      if (meta.manual_type) setManualType(meta.manual_type);
      if (meta.suggested_machine_id) {
        setMachineId(meta.suggested_machine_id);
      } else if (machines.length > 0 && meta.machine_model) {
        const matched = machines.find(
          (m) =>
            m.model?.toLowerCase().includes(meta.machine_model.toLowerCase()) ||
            m.name.toLowerCase().includes(meta.machine_model.toLowerCase())
        );
        if (matched) setMachineId(matched.id);
      }
    } catch (err: unknown) {
      console.warn("Notice: Fast text metadata extraction skipped:", err);
      if (!title) setTitle(selectedFile.name.replace(/\.pdf$/i, ""));
    } finally {
      setExtracting(false);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setErrorMsg(t("ui.p.upload.pickFirst"));
      return;
    }

    setUploading(true);
    setErrorMsg("");
    setActiveStage(1);

    const fd = new FormData();
    fd.append("file", file);
    if (machineId && machineId !== "null" && machineId !== "auto") fd.append("machine_id", machineId);
    if (title) fd.append("title", title);
    fd.append("manual_type", manualType);
    if (version) fd.append("version", version);

    try {
      const res = await uploadManual(fd);
      setCreatedManualId(res.manual_id);
      setActiveStage(2);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("ui.p.upload.fail");
      setErrorMsg(msg);
      setUploading(false);
      setActiveStage(0);
    }
  };

  const reset = () => {
    setUploading(false);
    setFile(null);
    setTitle("");
    setVersion("");
    setAutoMeta(null);
    setActiveStage(0);
    setProgressPct(0);
    setPagesProcessed(0);
    setCreatedManualId(null);
  };

  const finished = activeStage === 6;

  return (
    <ConsoleLayout>
      <div style={{ maxWidth: 820 }}>
        <PageHead title={t("ui.p.upload.title")} lead={uploading ? undefined : t("ui.p.upload.lead")} />

        {errorMsg && (
          <div className="mx-note stop mb-5" role="alert">
            <CircleAlert />
            <span>{errorMsg}</span>
          </div>
        )}

        {!uploading ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop} className={`mx-drop${dragActive ? " over" : ""}`}>
              <input type="file" accept=".pdf,application/pdf" onChange={handleInputChange} aria-label={t("ui.p.upload.drop")} />
              {file ? <FileText /> : <FileUp />}
              <b>{file ? file.name : t("ui.p.upload.drop")}</b>
              <span className="mx-muted">
                {file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB. ${t(extracting ? "ui.p.upload.analyzing" : "ui.p.upload.readyFile")}` : t("ui.p.upload.dropHint")}
              </span>
            </div>

            {autoMeta && (
              <div className="mx-note ok">
                <CircleCheck />
                <span>
                  <b>{t("ui.p.upload.detected")}</b>
                  <br />
                  {[
                    [autoMeta.manufacturer, autoMeta.machine_model].filter(Boolean).join(" "),
                    autoMeta.page_count ? t("doc.pagesN").replace("{n}", String(autoMeta.page_count)) : "",
                    autoMeta.detected_error_codes?.length ? `${t("ui.p.upload.codes")}: ${autoMeta.detected_error_codes.length}` : "",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </div>
            )}

            {file && (
              <div className="mx-card mx-pad grid sm:grid-cols-2 gap-5">
                <div className="mx-field sm:col-span-2">
                  <label htmlFor="up-title">{t("ui.p.upload.manualTitle")}</label>
                  <input id="up-title" className="mx-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("ui.p.upload.titleHint")} />
                </div>
                <div className="mx-field sm:col-span-2">
                  <label htmlFor="up-machine">{t("ui.p.upload.machine")}</label>
                  <select id="up-machine" className="mx-input" value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                    <option value="">{t("ui.p.upload.autoMachine")}</option>
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mx-field">
                  <label htmlFor="up-type">{t("ui.p.upload.type")}</label>
                  <select id="up-type" className="mx-input" value={manualType} onChange={(e) => setManualType(e.target.value)}>
                    {MANUAL_TYPES.map((mt) => (
                      <option key={mt} value={mt}>
                        {t(`ui.p.upload.type.${mt}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mx-field">
                  <label htmlFor="up-version">
                    {t("ui.p.upload.edition")}{" "}
                    <span className="mx-muted" style={{ fontWeight: 400 }}>
                      ({t("adm.optional")})
                    </span>
                  </label>
                  <input id="up-version" className="mx-input" value={version} onChange={(e) => setVersion(e.target.value)} placeholder={t("ui.p.upload.editionHint")} />
                </div>
              </div>
            )}

            <div>
              <button type="submit" className="mx-btn mx-btn-primary mx-btn-big" disabled={!file || extracting}>
                {t("ui.p.upload.start")}
              </button>
            </div>
          </form>
        ) : (
          <div className="mx-card mx-pad flex flex-col gap-6">
            <div className="flex gap-4 items-start" role="status">
              {finished ? <CircleCheck className="shrink-0" style={{ color: "var(--mx-brand)", width: 32, height: 32 }} /> : <span className="mx-spin" style={{ marginTop: 6 }} />}
              <div>
                <h2 className="mx-h3" style={{ fontSize: 24 }}>
                  {t(finished ? "ui.p.upload.doneH" : "ui.p.upload.workingH")}
                </h2>
                <p className="m-0 mt-1" style={{ color: "var(--text-secondary)" }}>
                  {t(finished ? "ui.p.upload.doneText" : "ui.p.upload.workingText")}
                </p>
              </div>
            </div>

            {!finished && (
              <>
                <div>
                  <div className="fx-bar" aria-hidden="true">
                    <i style={{ width: `${Math.max(4, progressPct)}%` }} />
                  </div>
                  <p className="m-0 mt-2 mx-muted">
                    {pagesProcessed > 0 ? t("ui.p.upload.pagesParsed").replace("{n}", String(pagesProcessed)) : t(INGESTION_STAGES[Math.max(0, activeStage - 1)].title)}
                  </p>
                </div>
                <div>
                  <button type="button" className="mx-btn mx-btn-quiet" style={{ marginLeft: -12 }} onClick={reset}>
                    {t("ui.p.upload.cancel")}
                  </button>
                </div>
              </>
            )}

            {finished && (
              <div className="flex flex-wrap gap-3">
                <Link href="/dashboard" className="mx-btn mx-btn-primary">
                  {t("ui.fix")}
                </Link>
                {createdManualId && (
                  <Link href={`/documents/${createdManualId}`} className="mx-btn mx-btn-secondary">
                    {t("ui.p.upload.inspect")}
                  </Link>
                )}
                <button type="button" className="mx-btn mx-btn-quiet" onClick={reset}>
                  {t("ui.p.docs.upload")}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </ConsoleLayout>
  );
}
