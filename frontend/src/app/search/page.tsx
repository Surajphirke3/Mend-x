"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Search as SearchIcon } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import RequireUser from "@/components/common/RequireUser";
import Spinner from "@/components/ui/Spinner";
import { searchKnowledgeBase } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import { machineLabel, setMachine, useMachines } from "@/lib/machine";
import type { SearchResultItem } from "@/lib/types";

export default function SearchPage() {
  return (
    <RequireUser>
      <Search />
    </RequireUser>
  );
}

function Search() {
  const { t } = useLanguage();
  const { machines, machine } = useMachines();
  const [q, setQ] = useState("");
  const [top, setTop] = useState(10);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<{ q: string; items: SearchResultItem[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [copied, setCopied] = useState("");

  const go = async (e?: FormEvent, n = top) => {
    e?.preventDefault();
    const text = q.trim();
    if (!text || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const r = await searchKnowledgeBase(text, machine?.id, n, 0.1);
      setFound({ q: text, items: r.items || [] });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  const copy = async (r: SearchResultItem) => {
    try {
      await navigator.clipboard.writeText(r.excerpt);
      setCopied(r.chunk_id);
      setTimeout(() => setCopied(""), 2000);
    } catch {}
  };
  const pages = (r: SearchResultItem) => `${t("h.page")} ${r.page_start}${r.page_end && r.page_end !== r.page_start ? `–${r.page_end}` : ""}`;

  return (
    <ConsoleLayout>
      <div className="col" style={{ gap: 6 }}>
        <h1 className="pt">{t("ui.p.search.title")}</h1>
        <p className="lead">{t("ui.p.search.lead")}</p>
      </div>
      <form className="card col" style={{ gap: 14 }} onSubmit={go}>
        <div className="formgrid">
          <div>
            <label className="lbl" htmlFor="s-q">{t("h.wordCode")}</label>
            <input id="s-q" className="inp" type="search" enterKeyHint="search" placeholder="E-04" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div>
            <label className="lbl" htmlFor="s-m">{t("ui.p.docs.machine")}</label>
            <select id="s-m" className="inp" value={machine?.id ?? ""} onChange={(e) => setMachine(e.target.value || null)}>
              <option value="">{t("ui.p.search.allMachines")}</option>
              {machines.map((m) => <option key={m.id} value={m.id}>{machineLabel(m)}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" className="btn" disabled={busy || !q.trim()}>{busy ? <Spinner size="sm" /> : <SearchIcon aria-hidden="true" />}{t("ui.p.search.button")}</button>
      </form>
      <div aria-live="polite" className="col" style={{ gap: 12 }}>
        {failed && <p className="err">{t("ui.p.search.fail")}</p>}
        {found && !failed && (
          <p className="m0" style={{ fontWeight: 600, overflowWrap: "anywhere" }}>
            {found.items.length ? `${t("ui.p.search.found")}: ${found.items.length} · “${found.q}”` : t("ui.p.search.none")}
          </p>
        )}
        {found?.items.length === 0 && !failed && <p className="card m0 mute">{t("h.searchTip")}</p>}
        <ul className="plain col" style={{ gap: 10 }}>
          {found?.items.map((r) => (
            <li key={r.chunk_id} className="card col in" style={{ gap: 10, borderRadius: 22 }}>
              <div className="flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <b style={{ fontWeight: 600, lineHeight: 1.35, overflowWrap: "anywhere" }}>{r.manual_title}</b>
                  <span className="mute small-t" style={{ display: "block", overflowWrap: "anywhere" }}>{[pages(r), r.machine_name].filter(Boolean).join(" · ")}</span>
                </div>
                <button type="button" className="icb" onClick={() => copy(r)} aria-label={t(copied === r.chunk_id ? "ui.p.search.copied" : "ui.p.search.copy")}>{copied === r.chunk_id ? <Check size={20} className="tick" aria-hidden="true" /> : <Copy size={20} strokeWidth={1.8} aria-hidden="true" />}</button>
              </div>
              <p className="m0" style={{ fontSize: 16, whiteSpace: "pre-line", overflowWrap: "anywhere" }}><Marked text={r.excerpt} words={found.q} /></p>
              <div className="row" style={{ gap: 8 }}>
                <Link href={`/fix?prompt=${encodeURIComponent(`${found.q} (${r.manual_title}, ${pages(r)})`)}${r.machine_id ? `&machine=${r.machine_id}` : ""}`} className="btn btn-s">
                  {t("ui.p.search.ask")} <ArrowRight className="go" aria-hidden="true" />
                </Link>
                <Link href={`/documents/${r.manual_id}`} className="btn btn2 btn-s">{t("ui.p.docs.open")}</Link>
              </div>
            </li>
          ))}
        </ul>
        {found && found.items.length >= top && top < 50 && (
          <button type="button" className="btn btn2" disabled={busy} onClick={() => { const n = top === 10 ? 20 : 50; setTop(n); go(undefined, n); }}>{t("h.showMore")}</button>
        )}
      </div>
    </ConsoleLayout>
  );
}

/** Marks the words that were searched for. */
function Marked({ text, words }: { text: string; words: string }) {
  const list = words.split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!list.length) return <>{text}</>;
  return <>{text.split(new RegExp(`(${list.join("|")})`, "gi")).map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</>;
}
