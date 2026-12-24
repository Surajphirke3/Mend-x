"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ChevronDown, CircleCheck, RotateCw, TriangleAlert } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import PageHead from "@/components/console/PageHead";
import { getSystemStatus } from "@/lib/api";
import { SystemStatusData } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

const REFRESH_MS = 10000;
const isUp = (s?: string) => ["online", "connected", "operational", "active", "ok", "healthy"].includes((s ?? "").toLowerCase());

const uptime = (seconds: number) => {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return [d && `${d} d`, h && `${h} h`, `${m} min`].filter(Boolean).join(" ");
};

export default function SystemStatusPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<SystemStatusData | null>(null);
  const [failed, setFailed] = useState(false);
  const [checked, setChecked] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await getSystemStatus());
      setFailed(false);
    } catch {
      setFailed(true);
    }
    setChecked(new Date());
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  const parts = data
    ? [
        { name: t("ui.p.search.tag"), up: isUp(data.chromadb?.status) },
        { name: "Apex", up: isUp(data.groq?.status) },
        { name: t("ui.p.status.sql"), up: isUp(data.database?.status) },
        { name: t("ui.p.status.cache"), up: isUp(data.redis?.status) },
      ]
    : [];
  const allUp = !failed && parts.length > 0 && parts.every((p) => p.up);

  return (
    <ConsoleLayout>
      <div style={{ maxWidth: 820 }}>
        <PageHead title={t("ui.p.status.title")}>
          <button type="button" className="mx-btn mx-btn-secondary" onClick={load}>
            <RotateCw />
            {t("ui.p.status.refresh")}
          </button>
        </PageHead>

        {!checked ? (
          <span className="mx-spin" role="status" />
        ) : (
          <div className={`mx-note mb-6 ${allUp ? "ok" : "stop"}`} role="status" style={{ padding: 20 }}>
            {allUp ? <CircleCheck /> : <TriangleAlert />}
            <span>
              <b style={{ fontSize: 20 }}>{t(failed ? "ui.p.status.fail" : allUp ? "ui.p.status.okH" : "ui.p.status.warnH")}</b>
              <br />
              {t(failed ? "fx.errText" : allUp ? "ui.p.status.okText" : "ui.p.status.warnText")} ({checked.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
            </span>
          </div>
        )}

        {data && !failed && (
          <>
            <ul className="mx-rows mb-8">
              {parts.map((p) => (
                <li key={p.name}>
                  <div className="grow">
                    <b>{p.name}</b>
                  </div>
                  <span className={`mx-state ${p.up ? "ok" : "stop"}`}>
                    {p.up ? <CircleCheck /> : <TriangleAlert />}
                    {t(p.up ? "ui.p.status.pool" : "ui.p.docs.failed")}
                  </span>
                </li>
              ))}
            </ul>

            <details className="fx-more">
              <summary>
                {t("fx.eng")}
                <ChevronDown />
              </summary>
              <dl className="mx-specs" style={{ paddingBottom: 18 }}>
                {(
                  [
                    [t("ui.p.status.count"), data.chromadb?.vector_count?.toLocaleString()],
                    [t("ui.p.status.collection"), data.chromadb?.collection],
                    [t("ui.p.status.metric"), data.chromadb?.metric],
                    [t("ui.p.status.qLatency"), data.chromadb?.latency_ms != null && `${data.chromadb.latency_ms} ms`],
                    [`${t("ui.p.status.sql")}, ${t("ui.p.status.ping")}`, data.database?.latency_ms != null && `${data.database.latency_ms} ms`],
                    [`${t("ui.p.status.cache")}, ${t("ui.p.status.strategy")}`, data.cache?.strategy],
                    [t("ui.p.status.defModel"), data.groq?.default_model],
                    [t("ui.p.status.app"), data.runtime && `${data.runtime.version} (${data.runtime.environment})`],
                    [t("ui.p.status.python"), data.runtime?.python_version],
                    [t("ui.p.status.uptime"), data.runtime?.uptime_seconds != null && uptime(data.runtime.uptime_seconds)],
                  ] as const
                )
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k}>
                      <dt>{k.replace(/[:：]\s*$/, "")}</dt>
                      <dd style={{ overflowWrap: "anywhere" }}>{v}</dd>
                    </div>
                  ))}
              </dl>
            </details>
          </>
        )}
      </div>
    </ConsoleLayout>
  );
}
