"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, CircleAlert } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { getSystemStatus } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";
import type { SystemStatusData } from "@/lib/types";

const good = (s?: string) => ["online", "connected", "active", "configured", "operational"].includes((s ?? "").toLowerCase());

/** What the server reports about itself, checked every `every` milliseconds while the page is open. */
export function useSystemStatus(every = 0) {
  const [data, setData] = useState<SystemStatusData | null>(null);
  const [failed, setFailed] = useState(false);
  const [at, setAt] = useState<Date | null>(null);
  const load = useCallback(async () => {
    try {
      setData(await getSystemStatus());
      setAt(new Date());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
    if (!every) return;
    const timer = setInterval(() => !document.hidden && load(), every);
    return () => clearInterval(timer);
  }, [load, every]);
  const parts = [
    { k: "Apex", ok: good(data?.groq?.status) },
    { k: "ui.p.search.tag", ok: good(data?.chromadb?.status) },
    { k: "ui.p.status.sql", ok: good(data?.database?.status) },
  ];
  return { data, failed, at, load, parts, allOk: !!data && !failed && parts.every((p) => p.ok) };
}

export function PartsList({ parts }: { parts: { k: string; ok: boolean }[] }) {
  const { t } = useLanguage();
  return (
    <ul className="list">
      {parts.map((p) => (
        <li key={p.k}>
          {p.ok ? <Check size={22} style={{ flex: "none", color: "var(--done)" }} aria-hidden="true" /> : <CircleAlert size={22} style={{ flex: "none", color: "var(--coral-i)" }} aria-hidden="true" />}
          <span className="flex-1 min-w-0" style={{ fontWeight: 500 }}>{t(p.k, p.k)}</span>
          <b style={{ fontWeight: 600, color: p.ok ? "var(--done-i)" : "var(--coral-i)" }}>{t(p.ok ? "ui.p.docs.ready" : "h.notWorking")}</b>
        </li>
      ))}
    </ul>
  );
}

export default function SystemParts() {
  const { t } = useLanguage();
  const { data, failed, parts } = useSystemStatus();
  if (failed) return <p className="err">{t("ui.p.status.fail")}</p>;
  if (!data) return <Spinner size="sm" label={t("h.checking")} />;
  return <PartsList parts={parts} />;
}
