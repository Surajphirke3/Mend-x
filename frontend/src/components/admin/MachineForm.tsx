"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { createMachine } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";

const FIELDS = [["name", "h.mName", "VF-4"], ["model", "ui.p.doc.model", "VF-4SS"], ["manufacturer", "ui.p.doc.maker", "Haas"], ["category", "ui.p.doc.category", "CNC"]] as const;
const BLANK = { name: "", model: "", manufacturer: "", category: "" };

export default function MachineForm({ onCreated }: { onCreated: () => void }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!v.name.trim()) {
      setError(t("h.mNeed"));
      return;
    }
    setBusy(true);
    setError("");
    try {
      await createMachine({ name: v.name.trim(), model: v.model.trim() || undefined, manufacturer: v.manufacturer.trim() || undefined, category: v.category.trim() || undefined });
      setV(BLANK);
      setOpen(false);
      onCreated();
    } catch (err) {
      setError(`${t("h.mFail")} ${err instanceof Error && !(err instanceof TypeError) ? err.message : ""}`);
    } finally {
      setBusy(false);
    }
  };

  if (!open)
    return (
      <button type="button" className="btn btn-s" style={{ alignSelf: "flex-start" }} onClick={() => setOpen(true)}>
        <Plus aria-hidden="true" />
        {t("h.addMachine")}
      </button>
    );
  return (
    <form className="card col in" style={{ gap: 14 }} onSubmit={submit}>
      <h2 className="h3">{t("h.addMachine")}</h2>
      <div className="formgrid">
        {FIELDS.map(([k, label, hint]) => (
          <div key={k}>
            <label className="lbl" htmlFor={`m-${k}`}>{t(label)}</label>
            <input id={`m-${k}`} className="inp" value={v[k]} placeholder={hint} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </div>
        ))}
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="cta">
        <button type="submit" className="btn" disabled={busy}>{t("h.save")}</button>
        <button type="button" className="btn btn2" onClick={() => setOpen(false)}>{t("h.cancel")}</button>
      </div>
    </form>
  );
}
