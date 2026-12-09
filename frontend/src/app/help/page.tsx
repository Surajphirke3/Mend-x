"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  BookOpen,
  AlertTriangle,
  Zap,
  Cpu,
  Search,
  Camera,
  Languages,
  FileText,
  Keyboard,
  ShieldAlert,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { useLanguage } from "@/lib/i18n/context";

export default function HelpPage() {
  const { t } = useLanguage();
  const [alarmSearch, setAlarmSearch] = useState("");

  const alarmCodes = [
    {
      code: "E-04 / 104",
      system: t("ui.p.help.a1s"),
      title: t("ui.p.help.a1t"),
      cause: t("ui.p.help.a1c"),
      immediateAction: t("ui.p.help.a1a"),
    },
    {
      code: "AL-24",
      system: t("ui.p.help.a2s"),
      title: t("ui.p.help.a2t"),
      cause: t("ui.p.help.a2c"),
      immediateAction: t("ui.p.help.a2a"),
    },
    {
      code: "F30002",
      system: t("ui.p.help.a3s"),
      title: t("ui.p.help.a3t"),
      cause: t("ui.p.help.a3c"),
      immediateAction: t("ui.p.help.a3a"),
    },
    {
      code: "HYD-LOW-01",
      system: t("ui.p.help.a4s"),
      title: t("ui.p.help.a4t"),
      cause: t("ui.p.help.a4c"),
      immediateAction: t("ui.p.help.a4a"),
    },
    {
      code: "AXIS-LAG-08",
      system: t("ui.p.help.a5s"),
      title: t("ui.p.help.a5t"),
      cause: t("ui.p.help.a5c"),
      immediateAction: t("ui.p.help.a5a"),
    },
    {
      code: "EMERG-STOP-00",
      system: t("ui.p.help.a6s"),
      title: t("ui.p.help.a6t"),
      cause: t("ui.p.help.a6c"),
      immediateAction: t("ui.p.help.a6a"),
    },
  ];

  const filteredAlarms = alarmCodes.filter(
    (a) =>
      a.code.toLowerCase().includes(alarmSearch.toLowerCase()) ||
      a.system.toLowerCase().includes(alarmSearch.toLowerCase()) ||
      a.title.toLowerCase().includes(alarmSearch.toLowerCase()) ||
      a.cause.toLowerCase().includes(alarmSearch.toLowerCase())
  );

  return (
    <LandingLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-500 mb-1">
            <BookOpen className="w-4 h-4" />
            <span>{t("ui.p.help.tag")}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight sm:text-4xl">
            {t("ui.p.help.title")}
          </h1>
          <p className="mt-2 text-base text-muted-foreground max-w-3xl">
            {t("ui.p.help.lead")}
          </p>
        </div>

        {/* LOTO Warning Banner */}
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5 mb-10 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-red-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <h4 className="font-bold text-red-500 text-sm mb-1 uppercase tracking-wide">
              {t("ui.p.help.lotoH")}
            </h4>
            <p className="text-muted-foreground leading-relaxed">
              {t("ui.p.help.lotoText")}
            </p>
          </div>
        </div>

        {/* Quick Guide Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Card 1: Asking Effective Questions */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-amber-500/15 flex items-center justify-center text-amber-500 mb-4">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-foreground mb-2">{t("ui.p.help.askH")}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              {t("ui.p.help.askText")}
            </p>
            <div className="bg-background border border-border rounded p-3 text-[11px] font-mono text-muted-foreground">
              {t("ui.p.help.askEx")}
            </div>
          </div>

          {/* Card 2: Multimodal Camera Inspection */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-blue-500/15 flex items-center justify-center text-blue-500 mb-4">
              <Camera className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-foreground mb-2">{t("ui.p.help.photoH")}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              {t("ui.p.help.photoText")}
            </p>
            <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
              <li>{t("ui.p.help.photo1")}</li>
              <li>{t("ui.p.help.photo2")}</li>
              <li>{t("ui.p.help.photo3")}</li>
            </ul>
          </div>

          {/* Card 3: Multilingual Voice & Text */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-500 mb-4">
              <Languages className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-foreground mb-2">{t("ui.p.help.langH")}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed mb-4">
              {t("ui.p.help.langText")}
            </p>
            <div className="bg-background border border-border rounded p-3 text-[11px] font-mono text-muted-foreground">
              &quot;मशीन का हाइड्रोलिक प्रेशर कम हो रहा है, क्या चेक करें?&quot;
            </div>
          </div>
        </div>

        {/* Alarm Code Cheat-Sheet */}
        <div className="bg-card border border-border rounded-xl p-6 sm:p-8 shadow-sm mb-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-500 uppercase tracking-wider mb-1">
                <AlertTriangle className="w-4 h-4" />
                <span>{t("ui.p.help.codesTag")}</span>
              </div>
              <h2 className="text-xl font-bold text-foreground">{t("ui.p.help.codesH")}</h2>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={alarmSearch}
                onChange={(e) => setAlarmSearch(e.target.value)}
                placeholder={t("ui.p.help.filter")}
                className="w-full pl-9 pr-3 py-1.5 bg-background border border-border rounded-lg text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-secondary/50 text-muted-foreground font-semibold uppercase tracking-wider text-[11px] border-b border-border">
                <tr>
                  <th className="py-3 px-4">{t("ui.p.help.colCode")}</th>
                  <th className="py-3 px-4">{t("ui.p.help.colSystem")}</th>
                  <th className="py-3 px-4">{t("ui.p.help.colDesc")}</th>
                  <th className="py-3 px-4">{t("ui.p.help.colCause")}</th>
                  <th className="py-3 px-4">{t("ui.p.help.colAction")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredAlarms.map((a, idx) => (
                  <tr key={idx} className="hover:bg-secondary/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-500 whitespace-nowrap">
                      {a.code}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-secondary text-foreground text-[11px]">
                        {a.system}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-foreground">{a.title}</td>
                    <td className="py-3.5 px-4 text-muted-foreground max-w-xs">{a.cause}</td>
                    <td className="py-3.5 px-4 text-foreground leading-relaxed max-w-sm">
                      {a.immediateAction}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className="bg-card border border-border rounded-xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Keyboard className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold text-foreground">{t("ui.p.help.keysH")}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-background border border-border rounded-lg flex items-center justify-between">
              <span className="text-muted-foreground">{t("ui.p.help.keySend")}</span>
              <kbd className="px-2 py-1 bg-secondary border border-border rounded text-[11px] font-mono font-bold">
                Enter
              </kbd>
            </div>

            <div className="p-3 bg-background border border-border rounded-lg flex items-center justify-between">
              <span className="text-muted-foreground">{t("ui.p.help.keyLine")}</span>
              <kbd className="px-2 py-1 bg-secondary border border-border rounded text-[11px] font-mono font-bold">
                Shift + Enter
              </kbd>
            </div>

            <div className="p-3 bg-background border border-border rounded-lg flex items-center justify-between">
              <span className="text-muted-foreground">{t("ui.p.help.keySearch")}</span>
              <kbd className="px-2 py-1 bg-secondary border border-border rounded text-[11px] font-mono font-bold">
                /
              </kbd>
            </div>

            <div className="p-3 bg-background border border-border rounded-lg flex items-center justify-between">
              <span className="text-muted-foreground">{t("ui.p.help.keyClose")}</span>
              <kbd className="px-2 py-1 bg-secondary border border-border rounded text-[11px] font-mono font-bold">
                Esc
              </kbd>
            </div>
          </div>
        </div>
      </div>
    </LandingLayout>
  );
}
