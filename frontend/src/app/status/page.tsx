"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Database,
  Server,
  Zap,
  Cpu,
  Clock,
  HardDrive,
  Shield,
  Layers,
} from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import { getSystemStatus } from "@/lib/api";
import { SystemStatusData } from "@/lib/types";
import { useLanguage } from "@/lib/i18n/context";

export default function SystemStatusPage() {
  const { t } = useLanguage();
  const [data, setData] = useState<SystemStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const fetchStatus = useCallback(async () => {
    try {
      setError(null);
      const res = await getSystemStatus();
      setData(res);
      setLastRefreshed(new Date());
    } catch (err: any) {
      setError(err?.message || t("ui.p.status.fail"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    if (!autoRefresh) return;
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus, autoRefresh]);

  const formatUptime = (seconds?: number) => {
    if (!seconds && seconds !== 0) return "N/A";
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    const parts = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0 || d > 0) parts.push(`${h}h`);
    if (m > 0 || h > 0 || d > 0) parts.push(`${m}m`);
    parts.push(`${s}s`);
    return parts.join(" ");
  };

  const getStatusBadge = (status?: string) => {
    const s = (status || "").toLowerCase();
    if (s === "online" || s === "connected" || s === "operational" || s === "ready" || s === "standby" || s === "configured" || s === "active") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {status}
        </span>
      );
    }
    if (s.includes("fallback") || s.includes("in-memory") || s.includes("degraded") || s === "loading" || s === "disabled") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/15 text-amber-500 border border-amber-500/30">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-500/15 text-red-500 border border-red-500/30">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        {status || "unknown"}
      </span>
    );
  };

  const isSystemHealthy =
    data &&
    (data.chromadb?.status === "connected" || data.chromadb?.status === "online" || data.chromadb?.status.includes("fallback")) &&
    (data.database?.status === "online" || data.database?.status === "connected" || data.database?.status.includes("sqlite"));

  return (
    <ConsoleLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500 mb-1">
              <Activity className="w-4 h-4" />
              <span>{t("ui.p.status.tag")}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight sm:text-4xl">
              {t("ui.p.status.title")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("ui.p.status.lead")}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded accent-amber-500"
              />
              <span>{t("ui.p.status.auto")}</span>
            </label>

            <button
              onClick={() => {
                setLoading(true);
                fetchStatus();
              }}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-secondary hover:bg-secondary/80 text-foreground text-xs font-semibold rounded-lg transition-colors border border-border"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{t("ui.p.status.refresh")}</span>
            </button>
          </div>
        </div>

        {/* Global Banner */}
        <div
          className={`p-5 rounded-xl border mb-8 flex items-center justify-between flex-wrap gap-4 ${
            isSystemHealthy
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-amber-500/10 border-amber-500/30 text-amber-400"
          }`}
        >
          <div className="flex items-center gap-3">
            {isSystemHealthy ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
            )}
            <div>
              <h3 className="font-bold text-base text-foreground">
                {isSystemHealthy ? t("ui.p.status.okH") : t("ui.p.status.warnH")}
              </h3>
              <p className="text-xs text-muted-foreground">
                {isSystemHealthy
                  ? t("ui.p.status.okText")
                  : t("ui.p.status.warnText")}
              </p>
            </div>
          </div>

          <div className="text-xs font-mono text-muted-foreground">
            Last checked: {lastRefreshed.toLocaleTimeString()}
          </div>
        </div>

        {/* Component Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {/* ChromaDB Vector Store */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-foreground">{t("ui.p.status.chroma")}</h3>
              </div>
              {getStatusBadge(data?.chromadb?.status)}
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.metric")}</span>
                <span className="font-mono font-bold text-amber-500 uppercase">
                  {data?.chromadb?.metric || "cosine"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.count")}</span>
                <span className="font-mono font-bold text-foreground">
                  {data?.chromadb?.vector_count !== undefined
                    ? data.chromadb.vector_count.toLocaleString()
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.collection")}</span>
                <span className="font-mono text-foreground">
                  {data?.chromadb?.collection || "manual_chunks"}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">{t("ui.p.status.qLatency")}</span>
                <span className="font-mono text-emerald-500">
                  {data?.chromadb?.latency_ms !== undefined ? `${data.chromadb.latency_ms} ms` : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Relational Database */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HardDrive className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-foreground">{t("ui.p.status.sql")}</h3>
              </div>
              {getStatusBadge(data?.database?.status)}
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.engine")}</span>
                <span className="font-mono font-bold text-foreground">SQLite / PostgreSQL</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.ping")}</span>
                <span className="font-mono text-emerald-500">
                  {data?.database?.latency_ms !== undefined ? `${data.database.latency_ms} ms` : "—"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.acid")}</span>
                <span className="font-mono text-foreground">{t("ui.p.status.enforced")}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">{t("ui.p.status.conn")}</span>
                <span className="font-mono text-emerald-500">{t("ui.p.status.pool")}</span>
              </div>
            </div>
          </div>

          {/* Local Fine-Tuned APEX Vision Engine */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="font-bold text-foreground">APEX Vision Model</h3>
              </div>
              {getStatusBadge(data?.apex?.status || "unavailable")}
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">Checkpoint</span>
                <span className="font-mono font-bold text-foreground">
                  {data?.apex?.checkpoint_name || "MENDX_stable_finetuned"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">Architecture</span>
                <span className="font-mono text-foreground">
                  SmolVLM2-500M ({data?.apex?.parameters || "~507M"})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">Execution Device</span>
                <span className="font-mono text-emerald-500 uppercase">
                  {data?.apex?.device || "auto"}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">Avg Inference / Cache</span>
                <span className="font-mono text-foreground">
                  {data?.apex?.avg_latency_ms ? `${data.apex.avg_latency_ms} ms` : "Standby"} · {data?.apex?.cache_entries ?? 0} cached
                </span>
              </div>
              {data?.apex?.reason && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 pt-1">
                  {data.apex.reason}
                </p>
              )}
            </div>
          </div>

          {/* Groq LPU Engine */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-foreground">{t("ui.p.status.groq")}</h3>
              </div>
              {getStatusBadge(data?.groq?.status)}
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.defModel")}</span>
                <span className="font-mono font-bold text-amber-500">
                  {data?.groq?.default_model || "openai/gpt-oss-120b"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.models")}</span>
                <span className="font-mono font-bold text-foreground">
                  {data?.groq?.models_available || 4}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.speed")}</span>
                <span className="font-mono text-emerald-500">~250-400 tok/s</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">{t("ui.p.status.vision")}</span>
                <span className="font-mono text-foreground">{t("ui.p.status.multimodal")}</span>
              </div>
            </div>
          </div>

          {/* Cache Subsystem */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-foreground">{t("ui.p.status.cache")}</h3>
              </div>
              {getStatusBadge(data?.redis?.status || data?.cache?.status)}
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.strategy")}</span>
                <span className="font-mono font-bold text-foreground">
                  {data?.cache?.strategy || "LRU Memory + Redis Adapter"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.embTtl")}</span>
                <span className="font-mono text-foreground">
                  {data?.cache?.embedding_cache_ttl || 86400}s (24h)
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.retTtl")}</span>
                <span className="font-mono text-foreground">
                  {data?.cache?.retrieval_cache_ttl || 3600}s (1h)
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">{t("ui.p.status.cachePing")}</span>
                <span className="font-mono text-emerald-500">
                  {data?.redis?.latency_ms !== undefined ? `${data.redis.latency_ms} ms` : "< 1 ms"}
                </span>
              </div>
            </div>
          </div>

          {/* Runtime & Environment */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Server className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-foreground">{t("ui.p.status.runtime")}</h3>
              </div>
              <span className="px-2 py-0.5 rounded text-xs font-semibold bg-secondary text-secondary-foreground">
                {data?.runtime?.environment || "production"}
              </span>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.app")}</span>
                <span className="font-mono font-bold text-foreground">
                  {data?.runtime?.app_name || "MEND - X"} v{data?.runtime?.version || "1.2.1"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.python")}</span>
                <span className="font-mono text-foreground">{data?.runtime?.python_version || "3.12+"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.os")}</span>
                <span className="font-mono text-foreground">{data?.runtime?.os || "Windows / Linux"}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">{t("ui.p.status.uptime")}</span>
                <span className="font-mono text-foreground">
                  {formatUptime(data?.runtime?.uptime_seconds)}
                </span>
              </div>
            </div>
          </div>

          {/* Security & Guardrails */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-500" />
                <h3 className="font-bold text-foreground">{t("ui.p.status.safety")}</h3>
              </div>
              {getStatusBadge("operational")}
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.injection")}</span>
                <span className="font-mono text-emerald-500 font-semibold">{t("ui.p.status.strict")}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.halluc")}</span>
                <span className="font-mono text-emerald-500 font-semibold">{t("ui.p.status.grounded")}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-border/70">
                <span className="text-muted-foreground">{t("ui.p.status.pii")}</span>
                <span className="font-mono text-foreground">{t("ui.p.status.enabled")}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-muted-foreground">{t("ui.p.status.tokens")}</span>
                <span className="font-mono text-foreground">{t("ui.p.status.tokensVal")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ConsoleLayout>
  );
}
