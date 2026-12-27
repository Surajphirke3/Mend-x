"use client";

import { useState } from "react";
import { Check, ChevronDown, CircleAlert, RotateCcw } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import RequireUser from "@/components/common/RequireUser";
import Spinner from "@/components/ui/Spinner";
import { PartsList, useSystemStatus } from "@/components/common/SystemParts";
import { useLanguage } from "@/lib/i18n/context";

export default function StatusPage() {
  return (
    <RequireUser>
      <Status />
    </RequireUser>
  );
}

const uptime = (s: number) => {
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return `${d ? `${d} d ` : ""}${d || h ? `${h} h ` : ""}${m} min`;
};

function Status() {
  const { t, language } = useLanguage();
  const [auto, setAuto] = useState(true);
  const { data, failed, at, load, parts, allOk } = useSystemStatus(auto ? 15000 : 0);
  const ms = (n?: number) => (n === undefined ? "–" : `${n} ms`);
  const rows: [string, string][] = data
    ? [
        [t("ui.p.status.count"), data.chromadb?.vector_count?.toLocaleString(language) ?? "–"],
        [t("ui.p.status.qLatency"), ms(data.chromadb?.latency_ms)],
        [`${t("ui.p.status.sql")}, ${t("ui.p.status.ping")}`, ms(data.database?.latency_ms)],
        [`${t("ui.p.status.cache")}:`, data.redis?.status === "connected" ? `Redis, ${ms(data.redis.latency_ms)}` : t(data.cache?.status === "off" ? "h.off" : "h.inServer")],
        [t("ui.p.status.defModel"), data.groq?.default_model ?? "–"],
        [t("ui.p.status.app"), `${data.runtime?.app_name} ${data.runtime?.version}`],
        [t("ui.p.status.python"), data.runtime?.python_version ?? "–"],
        [t("ui.p.status.os"), data.runtime?.os ?? "–"],
        [t("ui.p.status.uptime"), uptime(data.runtime?.uptime_seconds ?? 0)],
      ]
    : [];

  return (
    <ConsoleLayout>
      <div className="col" style={{ gap: 6 }}>
        <h1 className="pt">{t("ui.p.status.title")}</h1>
        <p className="lead">{t("h.statusP")}</p>
      </div>
      {!data && !failed ? (
        <Spinner label={t("h.checking")} />
      ) : (
        <section className="card flex items-center in" style={{ gap: 18, background: allOk ? "var(--sage)" : "var(--coral)" }} role="status">
          <span className="ic" style={{ background: "var(--card)", color: allOk ? "var(--done)" : "var(--coral-i)" }}>{allOk ? <Check aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}</span>
          <div className="min-w-0">
            <h2 className="h3">{t(failed ? "ui.p.status.fail" : allOk ? "ui.p.status.okH" : "ui.p.status.warnH")}</h2>
            <p style={{ margin: "4px 0 0" }}>{t(failed ? "h.checkWifi" : allOk ? "ui.p.status.okText" : "h.tellAdmin")}</p>
          </div>
        </section>
      )}
      {data && !failed && <section className="card"><PartsList parts={parts} /></section>}
      <div className="row" style={{ gap: 10 }}>
        <button type="button" className="btn btn2 btn-s" onClick={load}><RotateCcw aria-hidden="true" />{t("h.checkAgain")}</button>
        <button type="button" className={`chip${auto ? " on" : ""}`} aria-pressed={auto} onClick={() => setAuto(!auto)}>{auto && <Check size={18} aria-hidden="true" />}{t("h.auto15")}</button>
        {at && <span className="mute small-t">{t("h.lastCheck")} {at.toLocaleTimeString(language)}</span>}
      </div>
      {data && (
        <details className="qa">
          <summary>{t("ui.apex.engTag")}<ChevronDown size={22} strokeWidth={1.8} aria-hidden="true" /></summary>
          <ul className="list" style={{ paddingBottom: 12, fontSize: 16 }}>
            {rows.map(([a, b]) => (
              <li key={a} style={{ padding: "10px 0" }}>
                <span className="flex-1 min-w-0">{a}</span>
                <b style={{ fontWeight: 600, textAlign: "right", overflowWrap: "anywhere", maxWidth: "55%" }}>{b}</b>
              </li>
            ))}
          </ul>
        </details>
      )}
    </ConsoleLayout>
  );
}
