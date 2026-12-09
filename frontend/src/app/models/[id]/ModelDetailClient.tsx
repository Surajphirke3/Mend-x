"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, Brain, Check, Scale, ShieldCheck, Timer, TriangleAlert, X, Zap } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { getModel } from "@/lib/models";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

/** Plain-language versions of the model's strengths, one icon each. */
const ABILITIES = [
  { icon: Brain, n: 1 },
  { icon: Scale, n: 2 },
  { icon: TriangleAlert, n: 3 },
  { icon: BookOpen, n: 4 },
  { icon: ShieldCheck, n: 5 },
  { icon: Zap, n: 6 },
].map((a) => ({ icon: a.icon, title: `ui.apex.a${a.n}t`, text: `ui.apex.a${a.n}` }));

const NUMBERS = [
  { value: "2.6 s", label: "ui.apex.n1" },
  { value: "99.4%", label: "ui.apex.n2" },
  { value: "4B", label: "ui.apex.n3" },
  { value: "16k", label: "ui.apex.n4" },
];

const EXAMPLES = [1, 2, 3].map((n) => ({ q: `ui.apex.ex${n}q`, a: `ui.apex.ex${n}a` }));
const BEST_FOR = ["ui.apex.b1", "ui.apex.b2", "ui.apex.b3", "ui.apex.b4"];
const NOT_FOR = ["ui.apex.no1"];

export default function ModelDetailClient({ modelId }: { modelId: string }) {
  const model = getModel(modelId);
  if (!model) notFound();
  const { theme } = useTheme();
  const { user } = useAuth();
  const { t } = useLanguage();
  const fixHref = user ? "/dashboard" : "/login";
  const sfx = theme === "light" ? "light" : "dark";

  return (
    <LandingLayout>
      <main className="mx-wrap">
        {/* 1 · Meet Apex */}
        <section className="mx-section mx-screen mx-grid-bg" style={{ borderTop: 0, alignItems: "center", textAlign: "center" }}>
          <Image
            src={`/${model.id}-${sfx}.png`}
            alt={`${model.name} logo`}
            width={160}
            height={160}
            priority
            className="mx-rise"
            style={{ objectFit: "contain" }}
          />
          <span className="mx-eyebrow mx-rise mx-d1" style={{ alignSelf: "center" }}>
            {t("ui.apex.tag")}
          </span>
          <h1 className="mx-h1 mx-rise mx-d1">
            {t("ui.apex.meet")} <span className="mx-uline">{model.name}.</span>
          </h1>
          <p className="mx-lead mx-rise mx-d2">
            {t("ui.apex.lead")}
          </p>
          <div className="mx-hero-btns mx-rise mx-d3" style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
            <Link href={fixHref} className="mx-btn mx-btn-primary">
              {t("ui.apex.try")} <ArrowRight className="w-5 h-5 mx-arrow" />
            </Link>
            <a href="#numbers" className="mx-btn mx-btn-secondary">
              {t("ui.apex.more")}
            </a>
          </div>
        </section>

        {/* 2 · Numbers */}
        <section id="numbers" className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.apex.numTag")}</span>
          <h2 className="mx-h2">{t("ui.apex.numH")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
            {NUMBERS.map((n) => (
              <div key={n.label} className="mx-card mx-lift" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 8 }}>
                <span className="mx-display font-semibold" style={{ fontSize: "clamp(44px, 6vw, 64px)", lineHeight: 1, color: "var(--mx-brand)" }}>
                  {n.value}
                </span>
                <span className="text-[17px] text-[var(--text-secondary)]">{t(n.label)}</span>
              </div>
            ))}
          </div>
          <p className="m-0 text-sm text-[var(--text-muted)]">{t("ui.apex.numNote")}</p>
        </section>

        {/* 3 · What it does */}
        <section className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.apex.doTag")}</span>
          <h2 className="mx-h2">{t("ui.apex.doH")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
            {ABILITIES.map((a) => (
              <div key={a.title} className="mx-card mx-lift mx-tile" style={{ padding: 24, display: "flex", gap: 16, alignItems: "flex-start" }}>
                <span className="mx-ic">
                  <a.icon className="w-6 h-6" />
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <b className="text-[17px]">{t(a.title)}</b>
                  <span className="text-[15px] leading-6 text-[var(--text-secondary)]">{t(a.text)}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4 · Real examples */}
        <section className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.apex.exTag")}</span>
          <h2 className="mx-h2">{t("ui.apex.exH")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
            {EXAMPLES.map((u) => (
              <div key={u.q} className="mx-card" style={{ overflow: "hidden", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "16px 20px", background: "var(--mx-panel)", borderBottom: "1px solid var(--border)" }}>
                  <span className="text-sm text-[var(--text-muted)]">{t("ui.apex.problem")}</span>
                  <p className="m-0 mt-1 font-semibold">{t(u.q)}</p>
                </div>
                <div style={{ padding: 20, flex: 1 }}>
                  <span className="text-sm" style={{ color: "var(--mx-ok-fg)" }}>{t("ui.apex.does")}</span>
                  <p className="m-0 mt-1 text-[15px] leading-6 text-[var(--text-secondary)]">{t(u.a)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5 · Best for */}
        <section className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.apex.useTag")}</span>
          <h2 className="mx-h2">{t("ui.apex.useH")}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
            <div className="mx-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              <b className="text-lg">{t("ui.apex.great")}</b>
              {BEST_FOR.map((b) => (
                <span key={b} className="flex items-center gap-3 text-[16px]">
                  <span className="mx-fi" style={{ width: 32, height: 32 }}>
                    <Check className="w-4 h-4" strokeWidth={2.6} />
                  </span>
                  {t(b)}
                </span>
              ))}
            </div>
            <div className="mx-card" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              <b className="text-lg">{t("ui.apex.not")}</b>
              {NOT_FOR.map((b) => (
                <span key={b} className="flex items-center gap-3 text-[16px] text-[var(--text-secondary)]">
                  <span className="mx-fi" style={{ width: 32, height: 32, background: "var(--mx-sunken)", color: "var(--text-muted)" }}>
                    <X className="w-4 h-4" strokeWidth={2.6} />
                  </span>
                  {t(b)}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 6 · Technical details */}
        <section className="mx-section mx-screen">
          <span className="mx-eyebrow">{t("ui.apex.engTag")}</span>
          <h2 className="mx-h2">{t("ui.apex.engH")}</h2>
          <dl className="mx-card" style={{ margin: 0, padding: "8px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", columnGap: 40 }}>
            {model.specs.map((s) => (
              <div key={s.label} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "14px 0", borderBottom: "1px solid var(--border)" }}>
                <dt className="text-[var(--text-muted)]">{s.label}</dt>
                <dd className="m-0 text-right font-medium" style={{ fontFamily: "var(--font-mono), monospace", fontSize: 14 }}>
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
          <span className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <Timer className="w-4 h-4" /> {t("ui.apex.runs").replace("{provider}", model.provider).replace("{latency}", model.latency)}
          </span>
        </section>

        {/* 7 · Try it */}
        <section className="mx-cta mx-screen">
          <h2 className="mx-h2" style={{ color: "inherit", maxWidth: 640 }}>
            {t("ui.apex.ctaH")}
          </h2>
          <Link href={fixHref} className="mx-btn mx-btn-secondary">
            {t("ui.fix")} <ArrowRight className="w-5 h-5 mx-arrow" />
          </Link>
        </section>
      </main>
    </LandingLayout>
  );
}
