"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, FileText, Upload } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { extractManualMetadata, getManualStatus, uploadManual, type ExtractedManualMetadata } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import { machineLabel, reloadMachines, useMachines } from "@/lib/machine";

const TYPES = ["service", "operator", "parts", "installation", "other"];
const LAST = 6;

/** Pick a PDF, check what was found in it, then follow the reading until it is ready. */
export default function UploadManual() {
  const { t } = useLanguage();
  const { machines } = useMachines();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [looking, setLooking] = useState(false);
  const [meta, setMeta] = useState<ExtractedManualMetadata | null>(null);
  const [title, setTitle] = useState("");
  const [machineId, setMachineId] = useState("");
  const [type, setType] = useState("service");
  const [version, setVersion] = useState("");
  const [stage, setStage] = useState(0); // 0 form, 1 sending, 2-5 reading, 6 ready
  const [manualId, setManualId] = useState<string | null>(null);
  const [pct, setPct] = useState(0);
  const [read, setRead] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    setMachineId(new URLSearchParams(window.location.search).get("machine") ?? "");
  }, []);

  const busy = stage > 0 && stage < LAST;
  useEffect(() => {
    if (!manualId || !busy) return;
    const timer = setInterval(async () => {
      try {
        const s = await getManualStatus(manualId);
        const p = s.progress_pct ?? 0;
        setPct(p);
        setRead(s.pages_processed ?? 0);
        if (s.processing_status === "completed") {
          setPct(100);
          setStage(LAST);
          reloadMachines();
        } else if (s.processing_status === "failed") {
          setError(`${t("ui.p.upload.failProc")} ${s.error_message ?? ""}`);
          setManualId(null);
          setStage(0);
        } else setStage(p < 25 ? 2 : p < 35 ? 3 : p < 85 ? 4 : 5);
      } catch {
        /* wifi dropped for a moment: keep asking */
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [manualId, busy, t]);

  const pick = async (f?: File) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".pdf")) return setError(t("ui.p.upload.onlyPdf"));
    setError("");
    setFile(f);
    setMeta(null);
    setTitle(f.name.replace(/\.pdf$/i, ""));
    setLooking(true);
    try {
      const m = await extractManualMetadata(f);
      setMeta(m);
      if (m.title) setTitle(m.title);
      if (m.version) setVersion(m.version);
      if (TYPES.includes(m.manual_type)) setType(m.manual_type);
      const model = m.machine_model?.toLowerCase();
      const match = m.suggested_machine_id ?? (model ? machines.find((x) => x.model?.toLowerCase().includes(model) || x.name.toLowerCase().includes(model))?.id : undefined);
      if (match) setMachineId((had) => had || match);
    } catch {
      /* the look inside is only a help; the upload works without it */
    } finally {
      setLooking(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) return setError(t("ui.p.upload.pickFirst"));
    setError("");
    setPct(0);
    setRead(0);
    setStage(1);
    const fd = new FormData();
    fd.append("file", file);
    if (machineId) fd.append("machine_id", machineId);
    if (title.trim()) fd.append("title", title.trim());
    fd.append("manual_type", type);
    if (version.trim()) fd.append("version", version.trim());
    try {
      const r = await uploadManual(fd);
      setManualId(r.manual_id);
      setStage(2);
    } catch (err) {
      setError(`${t("ui.p.upload.fail")} ${err instanceof Error && !(err instanceof TypeError) ? err.message : ""}`);
      setStage(0);
    }
  };
  const reset = () => {
    setStage(0);
    setManualId(null);
    setFile(null);
    setMeta(null);
    setTitle("");
    setVersion("");
    setMachineId("");
  };

  if (stage > 0)
    return (
      <section className="card col in" style={{ gap: 18 }}>
        <div>
          <h2 className="h3" style={{ fontSize: 24 }}>{t(stage === LAST ? "ui.p.upload.doneH" : "ui.p.upload.workingH")}</h2>
          <p className="mute" style={{ margin: "4px 0 0" }}>{t(stage === LAST ? "ui.p.upload.doneText" : "ui.p.upload.workingText")}</p>
        </div>
        <div>
          <div className="bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("ui.p.upload.workingH")}><i style={{ width: `${Math.max(4, pct)}%` }} /></div>
          <p className="mute small-t" style={{ margin: "6px 0 0" }}>{pct}%{read > 0 && ` · ${t("ui.p.upload.pagesParsed").replace("{n}", String(read))}`}</p>
        </div>
        <ol className="list">
          {[1, 2, 3, 4, 5, 6].map((n) => {
            const ok = stage > n || stage === LAST;
            return (
              <li key={n}>
                <span className={`numdot${ok ? " ok" : stage === n ? " now" : ""}`}>{ok ? <Check size={18} className="tick" aria-hidden="true" /> : n}</span>
                <span className="flex-1 min-w-0">
                  <b style={{ fontWeight: 600 }}>{t(`ui.p.upload.s${n}t`)}</b>
                  <span className="mute small-t" style={{ display: "block" }}>{t(`ui.p.upload.s${n}d`)}</span>
                </span>
                {stage === n && !ok && <Spinner size="sm" />}
              </li>
            );
          })}
        </ol>
        {stage === LAST ? (
          <div className="cta">
            <Link href="/fix" className="btn">{t("ui.fix")} <ArrowRight className="go" aria-hidden="true" /></Link>
            {manualId && <Link href={`/documents/${manualId}`} className="btn btn2">{t("ui.p.upload.inspect")}</Link>}
            <button type="button" className="btn btn2" onClick={reset}>{t("h.addAnother")}</button>
          </div>
        ) : (
          stage > 1 && <button type="button" className="linkb" style={{ alignSelf: "flex-start" }} onClick={reset}>{t("h.addAnother")}</button>
        )}
      </section>
    );

  return (
    <form className="col" style={{ gap: 14 }} onSubmit={submit}>
      {error && <p className="err" role="alert" style={{ overflowWrap: "anywhere" }}>{error}</p>}
      <input ref={input} type="file" accept=".pdf,application/pdf" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <button
        type="button"
        className="tile flex items-center"
        style={{ gap: 18, padding: 22, outline: drag ? "3px solid var(--focus)" : "2px dashed var(--btn2-line)", outlineOffset: -2 }}
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files?.[0]); }}
      >
        <span className={`ic ${file ? "sage" : ""}`}>{file ? <FileText aria-hidden="true" /> : <Upload aria-hidden="true" />}</span>
        <span className="min-w-0" style={{ overflowWrap: "anywhere", fontSize: 18 }}>
          {file ? file.name : t("ui.p.upload.drop")}
          <span className="mute" style={{ display: "block", fontSize: 16, fontWeight: 400 }}>{file ? `${(file.size / 1048576).toFixed(1)} MB` : t("ui.p.upload.dropHint")}</span>
        </span>
      </button>
      {looking && <Spinner size="sm" label={t("ui.p.upload.analyzing")} />}
      {file && !looking && (
        <div className="col in" style={{ gap: 14 }}>
          {meta && (
            <section className="card">
              <h2 className="h3" style={{ marginBottom: 12 }}>{t("ui.p.upload.detected")}</h2>
              <dl className="factgrid">
                {([["ui.p.upload.model", meta.machine_model], ["ui.p.upload.maker", meta.manufacturer], ["ui.p.upload.pages", meta.page_count], ["ui.p.upload.codes", meta.detected_error_codes?.length]] as const).filter(([, v]) => v).map(([k, v]) => (
                  <div key={k}><dt className="mute small-t">{t(k)}</dt><dd style={{ margin: 0, fontWeight: 600, overflowWrap: "anywhere" }}>{v}</dd></div>
                ))}
              </dl>
            </section>
          )}
          <section className="card formgrid">
            <div>
              <label className="lbl" htmlFor="u-title">{t("ui.p.upload.manualTitle")}</label>
              <input id="u-title" className="inp" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("ui.p.upload.titleHint")} />
            </div>
            <div>
              <label className="lbl" htmlFor="u-machine">{t("ui.p.upload.machine")}</label>
              <select id="u-machine" className="inp" value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                <option value="">{t("ui.p.upload.autoMachine")}</option>
                {machines.map((m) => <option key={m.id} value={m.id}>{machineLabel(m)}</option>)}
              </select>
            </div>
            <div>
              <label className="lbl" htmlFor="u-type">{t("ui.p.upload.type")}</label>
              <select id="u-type" className="inp" value={type} onChange={(e) => setType(e.target.value)}>
                {TYPES.map((x) => <option key={x} value={x}>{t(`ui.p.upload.type.${x}`)}</option>)}
              </select>
            </div>
            <div>
              <label className="lbl" htmlFor="u-ver">{t("ui.p.upload.edition")}</label>
              <input id="u-ver" className="inp" value={version} onChange={(e) => setVersion(e.target.value)} placeholder={t("ui.p.upload.editionHint")} />
            </div>
          </section>
          <button type="submit" className="btn">{t("ui.p.upload.start")} <ArrowRight className="go" aria-hidden="true" /></button>
        </div>
      )}
    </form>
  );
}
