"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  ClipboardList,
  Clock,
  FileText,
  FolderUp,
  ListChecks,
  MessageSquareText,
  Route,
  Timer,
  TrendingDown,
  WifiOff,
  Wrench,
  Zap,
} from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const BRANDS = ["Haas", "Siemens", "KUKA", "FANUC", "ABB", "Allen-Bradley", "Bosch Rexroth", "Beckhoff", "Yaskawa", "Mitsubishi"];

const FACTS = [
  { icon: TrendingDown, value: "$260K", label: "ui.home.fact1" },
  { icon: Clock, value: "4.5 h", label: "ui.home.fact2" },
  { icon: Zap, value: "8 s", label: "ui.home.fact3", brand: true },
];


const FLOW = [
  { icon: Camera, text: "ui.home.flow1" },
  { icon: BookOpen, text: "ui.home.flow2" },
  { icon: Route, text: "ui.home.flow3" },
  { icon: ListChecks, text: "ui.home.flow4" },
];

const FEATURES = [
  { icon: FileText, text: "ui.home.feat1" },
  { icon: Wrench, text: "ui.home.feat2" },
  { icon: WifiOff, text: "ui.home.feat3" },
  { icon: FolderUp, text: "ui.home.feat4" },
  { icon: ClipboardList, text: "ui.home.feat5" },
  { icon: MessageSquareText, text: "ui.home.feat6" },
];

const FAQ = [1, 2, 3, 4].map((n) => ({ q: `ui.home.q${n}`, a: `ui.home.a${n}` }));

export default function HomePage() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { t } = useLanguage();
  const fixHref = user ? "/dashboard" : "/login";
  const sfx = theme === "light" ? "light" : "dark";

  return (
    <LandingLayout>
      <main id="top" className="mx-wrap">
        {/* Hero */}
        <div className="mx-screen mx-screen-hero">
        <section className="mx-grid-bg mx-hero" style={{ padding: "48px 0", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
            <h1 className="mx-h1 mx-rise">
              {t("ui.home.h1a")} <span className="mx-uline">{t("ui.home.h1b")}</span>
            </h1>
            <p className="mx-lead mx-rise mx-d1">
              {t("ui.home.lead")}
            </p>
            <div className="mx-hero-btns mx-rise mx-d2" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href={fixHref} className="mx-btn mx-btn-primary">
                {t("ui.fix")} <ArrowRight className="w-5 h-5 mx-arrow" />
              </Link>
              <a href="#how" className="mx-btn mx-btn-secondary">
                {t("ui.home.seeHow")}
              </a>
            </div>
          </div>

          <div className="mx-card mx-hero-card mx-rise mx-d3" style={{ flex: "1 1 400px", minWidth: 0 }}>
            <div
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid var(--border)", background: "var(--mx-panel)" }}
            >
              <span className="text-sm font-semibold">{t("ui.home.yourFix")}</span>
              <span className="mx-pill">{t("ui.home.fromManual")}</span>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
                <span className="mx-code">Alarm 102</span>
                <span className="font-semibold">{t("ui.home.alarm")}</span>
              </div>
              <ol className="mx-steps text-[15px] leading-6" style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 }}>
                <li>{t("ui.home.step1")}</li>
                <li>{t("ui.home.step2")}</li>
                <li>{t("ui.home.step3")}</li>
              </ol>
              <p className="m-0 pt-3 text-sm text-[var(--text-muted)]" style={{ borderTop: "1px solid var(--border)" }}>
                {t("ui.home.source")}
              </p>
            </div>
            <div className="mx-done">
              <Check className="w-[18px] h-[18px]" strokeWidth={2.4} /> {t("ui.home.running")}
            </div>
          </div>
        </section>

        {/* Brands */}
        <section
          aria-label="Supported equipment"
          style={{ padding: "20px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", display: "flex", gap: 32, alignItems: "center" }}
        >
          <span className="text-sm text-[var(--text-muted)] whitespace-nowrap mx-hide-phone">{t("ui.home.worksWith")}</span>
          <div className="mx-roll">
            <div className="mx-roll-track">
              {[...BRANDS, ...BRANDS].map((b, i) => (
                <span key={i} aria-hidden={i >= BRANDS.length} className="whitespace-nowrap text-[var(--text-secondary)]">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </section>

        </div>

        {/* Problem */}
        <section id="problem" className="mx-section mx-screen" style={{ borderTop: 0 }}>
          <span className="mx-eyebrow">{t("ui.home.problemTag")}</span>
          <h2 className="mx-h2">{t("ui.home.problemH")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {FACTS.map((f) => (
              <div
                key={f.value}
                className="mx-card mx-lift mx-tile"
                style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12, borderColor: f.brand ? "var(--mx-brand)" : undefined }}
              >
                <span className="mx-ic" style={f.brand ? { background: "var(--mx-ok-bg)", color: "var(--mx-brand)" } : undefined}>
                  <f.icon className="w-7 h-7" />
                </span>
                <span className="mx-display text-5xl font-semibold" style={{ color: f.brand ? "var(--mx-brand)" : undefined }}>
                  {f.value}
                </span>
                <span className="text-[var(--text-secondary)]">{t(f.label)}</span>
              </div>
            ))}
          </div>
          <p className="m-0 text-sm text-[var(--text-muted)]">{t("ui.home.factNote")}</p>
        </section>

        {/* Model */}
        <section id="models" className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.home.modelTag")}</span>
          <h2 className="mx-h2">{t("ui.home.modelH")}</h2>
          <p className="mx-lead" style={{ marginTop: -12 }}>
            {t("ui.home.modelLead")}
          </p>
          <Link
            href="/models/apex"
            className="mx-card mx-lift no-underline text-inherit"
            style={{ padding: "clamp(24px, 4vw, 48px)", display: "flex", flexWrap: "wrap", gap: "clamp(24px, 4vw, 56px)", alignItems: "center" }}
          >
            <Image src={`/apex-${sfx}.png`} alt="Apex logo" width={180} height={180} className="mx-model-logo" style={{ objectFit: "contain" }} />
            <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 12 }}>
              <span className="mx-display font-semibold" style={{ fontSize: "clamp(32px, 4vw, 48px)", lineHeight: 1.1 }}>Apex</span>
              <p className="m-0 text-[var(--text-secondary)]">
                {t("ui.home.modelDesc")}
              </p>
              <div className="text-sm" style={{ display: "grid", gridTemplateColumns: "56px 1fr", gap: "8px 12px", alignItems: "center", maxWidth: 360 }}>
                <span className="text-[var(--text-muted)]">{t("ui.home.speed")}</span>
                <span className="mx-meter"><i style={{ width: "70%" }} /></span>
                <span className="text-[var(--text-muted)]">{t("ui.home.detail")}</span>
                <span className="mx-meter"><i style={{ width: "95%" }} /></span>
              </div>
              <span className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]">
                <Timer className="w-4 h-4" /> {t("ui.home.fewSeconds")}
              </span>
            </div>
            <span className="mx-btn mx-btn-secondary">
              {t("ui.home.learnApex")} <ArrowRight className="w-5 h-5 mx-arrow" />
            </span>
          </Link>
        </section>

        {/* How it works */}
        <section id="how" className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.home.stepsTag")}</span>
          <h2 className="mx-h2">{t("ui.nav.how")}</h2>
          <ol className="mx-flow">
            {FLOW.map((s) => (
              <li key={s.text} className="mx-tile">
                <span className="mx-ic">
                  <s.icon className="w-6 h-6" />
                </span>
                {t(s.text)}
              </li>
            ))}
          </ol>
        </section>

        {/* Features */}
        <section className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.home.whyTag")}</span>
          <h2 className="mx-h2">{t("ui.home.whyH")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px 24px" }}>
            {FEATURES.map((f) => (
              <div key={f.text} className="mx-tile" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="mx-ic">
                  <f.icon className="w-6 h-6" />
                </span>
                <span className="font-semibold text-[17px]">{t(f.text)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-section mx-screen mx-screen-row" style={{ flexDirection: "row", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 12 }}>
            <span className="mx-eyebrow">{t("ui.home.helpTag")}</span>
            <h2 className="mx-h2">{t("ui.home.faqH")}</h2>
          </div>
          <div className="mx-faq" style={{ flex: "2 1 480px" }}>
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  {t(f.q)}
                  <span aria-hidden="true">+</span>
                </summary>
                <p className="m-0 mt-2 text-[var(--text-secondary)] leading-7">{t(f.a)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing band */}
        <section className="mx-cta mx-screen">
          <h2 className="mx-h2" style={{ color: "inherit", maxWidth: 560 }}>
            {t("ui.home.ctaH")}
          </h2>
          <Link href={fixHref} className="mx-btn mx-btn-secondary">
            {t("ui.fix")} <ArrowRight className="w-5 h-5 mx-arrow" />
          </Link>
        </section>
      </main>
    </LandingLayout>
  );
}
