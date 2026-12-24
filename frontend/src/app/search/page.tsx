"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, Search, Wrench } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import PageHead from "@/components/console/PageHead";
import { searchKnowledgeBase, getMachines } from "@/lib/api";
import { SearchResultItem, Machine } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

const RESULTS = 10;
const MIN_MATCH = 0.1;

export default function SearchPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [machine, setMachine] = useState("");
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getMachines().then(setMachines).catch(console.error);
  }, []);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(false);
    try {
      const res = await searchKnowledgeBase(query.trim(), machine || undefined, RESULTS, MIN_MATCH);
      setResults(res.items || []);
    } catch {
      setError(true);
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const fixWith = (item: SearchResultItem) => {
    const prompt = `${query.trim()} (${item.manual_title}, ${t("doc.pageN").replace("{n}", String(item.page_start))})`;
    router.push(`/dashboard?prompt=${encodeURIComponent(prompt)}${item.machine_id ? `&machine=${encodeURIComponent(item.machine_id)}` : ""}`);
  };

  return (
    <ConsoleLayout>
      <PageHead title={t("ui.p.search.title")} lead={t("ui.p.search.lead")} />

      <form onSubmit={search} className="flex flex-wrap gap-3 mb-6">
        <div className="mx-search" style={{ flex: "3 1 300px" }}>
          <Search />
          <input type="search" className="mx-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("ui.p.search.placeholder")} aria-label={t("ui.p.search.title")} />
        </div>
        <select className="mx-input" style={{ flex: "1 1 200px", width: "auto" }} value={machine} onChange={(e) => setMachine(e.target.value)} aria-label={t("ui.p.docs.machine")}>
          <option value="">{t("ui.p.search.allMachines")}</option>
          {machines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <button type="submit" className="mx-btn mx-btn-primary" style={{ flex: "0 1 auto", minWidth: 130 }} disabled={loading || !query.trim()}>
          {t("ui.p.search.button")}
        </button>
      </form>

      {error && (
        <div className="mx-note stop" role="alert">
          <CircleAlert />
          <span>{t("ui.p.search.fail")}</span>
        </div>
      )}

      {loading && (
        <div className="mx-card mx-empty" role="status">
          <span className="mx-spin" />
          {t("fx.looking")}
        </div>
      )}

      {!loading && results?.length === 0 && (
        <div className="mx-card mx-empty">
          <b>{t("ui.p.search.none")}</b>
        </div>
      )}

      {!loading && results && results.length > 0 && (
        <ul className="mx-rows">
          {results.map((r) => (
            <li key={r.chunk_id} style={{ alignItems: "flex-start" }}>
              <div className="grow">
                <Link href={`/documents/${r.manual_id}`}>
                  {r.manual_title}, {t("doc.pageN").replace("{n}", String(r.page_start))}
                </Link>
                <span className="block mx-muted">{[r.machine_name, r.section_path].filter(Boolean).join(", ")}</span>
                <p style={{ margin: "8px 0 0", maxWidth: "68ch" }}>{r.excerpt}</p>
              </div>
              <button type="button" className="mx-btn mx-btn-secondary" onClick={() => fixWith(r)}>
                <Wrench />
                {t("doc.useThis")}
              </button>
            </li>
          ))}
        </ul>
      )}

      {results === null && !loading && (
        <p>
          {t("doc.prefer")}{" "}
          <Link href="/dashboard" className="mx-link">
            {t("ui.fix")}
          </Link>
        </p>
      )}
    </ConsoleLayout>
  );
}
