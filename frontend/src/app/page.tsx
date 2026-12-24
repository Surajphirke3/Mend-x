"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Check, ChevronDown, ClipboardList, FolderUp, MessageSquareText, Wrench } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const BRANDS = ["Haas", "Siemens", "KUKA", "FANUC", "ABB", "Allen-Bradley", "Bosch Rexroth", "Beckhoff", "Yaskawa", "Mitsubishi"];
const FLOW = [1, 2, 3, 4].map((n) => `ui.home.flow${n}`);
const FEATURES = [
  { icon: BookOpen, text: "ui.home.feat1" },
  { icon: MessageSquareText, text: "ui.home.feat6" },
  { icon: Wrench, text: "ui.home.feat2" },
  { icon: ClipboardList, text: "ui.home.feat5" },
  { icon: FolderUp, text: "ui.home.feat4" },
];
const FACTS = [
  { value: "$260K", label: "ui.home.fact1" },
  { value: "4.5 h", label: "ui.home.fact2" },
  { value: "8 s", label: "ui.home.fact3" },
];

export default function HomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [problem, setProblem] = useState("");
  const fixHref = user ? "/dashboard" : "/login";

  /** Start right from the home page; the question waits on the other side of sign-in. */
  const start = (e: React.FormEvent) => {
    e.preventDefault();
    const q = problem.trim();
    router.push(q ? `${fixHref}?prompt=${encodeURIComponent(q)}` : fixHref);
  };

  return (
    <LandingLayout>
      <main>
        <section className="mx-wrap mx-hero">
          <div className="flex flex-col gap-7">
            <h1 className="mx-h1">
              {t("ui.home.h1a")} {t("ui.home.h1b")}
            </h1>
            <p className="mx-lead">{t("ui.home.lead")}</p>
            <form className="mx-ask" onSubmit={start}>
              <label htmlFor="home-problem" className="mx-label">
                {t("fx.label")}
              </label>
              <div className="mx-ask-row">
                <input id="home-problem" className="mx-input" value={problem} onChange={(e) => setProblem(e.target.value)} placeholder={t("fx.hint")} autoComplete="off" />
                <button type="submit" className="mx-btn mx-btn-primary mx-btn-big">
                  {t("fx.get")}
                </button>
              </div>
            </form>
          </div>

          {/* A stopped machine, and the job sheet that gets it going */}
          <div>
            <div className="mx-panel">
              <div className="mx-panel-name">
                <span>Haas VF-4</span>
              </div>
              <div className="mx-panel-lcd">
                <strong>ALARM 102</strong>
                <span>SPINDLE OVERHEAT</span>
              </div>
              <div className="mx-sheet-paper">
                <b>{t("fx.do")}</b>
                <ol>
                  {[1, 2, 3].map((n) => (
                    <li key={n}>
                      <span className="mx-tickbox">
                        <Check className="mx-tick-in" strokeWidth={3.2} />
                      </span>
                      {t(`ui.home.step${n}`)}
                    </li>
                  ))}
                </ol>
                <p className="m-0 mx-small" style={{ paddingTop: 11, borderTop: "1px solid #dfe4df", color: "#43544e" }}>
                  {t("ui.home.source")}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div style={{ background: "var(--bg-surface)", borderBlock: "1px solid var(--border)" }}>
          <div className="mx-wrap mx-section">
            <h2 className="mx-h2">{t("ui.nav.how")}</h2>
            <ol className="mx-steps4">
              {FLOW.map((s, i) => (
                <li key={s}>
                  <span aria-hidden="true">{i + 1}</span>
                  {t(s)}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mx-wrap">
          <section className="mx-section">
            <div className="mx-two">
              <h2 className="mx-h2">{t("ui.home.whyH")}</h2>
              <ul className="mx-list">
                {FEATURES.map((f) => (
                  <li key={f.text}>
                    <f.icon />
                    {t(f.text)}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mx-section">
            <h2 className="mx-h2">{t("ui.home.problemH")}</h2>
            <dl className="mx-facts">
              {FACTS.map((f) => (
                <div key={f.value}>
                  <dt>{f.value}</dt>
                  <dd>{t(f.label)}</dd>
                </div>
              ))}
            </dl>
            <p className="m-0 mx-small mx-muted">{t("ui.home.factNote")}</p>
          </section>

          <section className="mx-section" style={{ gap: 16, paddingBlock: "clamp(36px, 5vw, 56px)" }}>
            <h2 className="mx-h3">{t("ui.home.worksWith")}</h2>
            <ul className="mx-brands">
              {BRANDS.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>

          <section className="mx-section" id="faq">
            <div className="mx-two">
              <h2 className="mx-h2">{t("ui.home.faqH")}</h2>
              <div className="mx-faq">
                {[1, 2, 3, 4].map((n) => (
                  <details key={n} open={n === 1}>
                    <summary>
                      {t(`ui.home.q${n}`)}
                      <ChevronDown aria-hidden="true" />
                    </summary>
                    <p>{t(`ui.home.a${n}`)}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </div>

        <section className="mx-cta" style={{ borderBottom: "1px solid var(--mx-deep-2)" }}>
          <div className="mx-wrap mx-cta-in">
            <h2 className="mx-h2">{t("ui.home.ctaH")}</h2>
            <Link href={fixHref} className="mx-btn mx-btn-signal mx-btn-big">
              {t("ui.fix")}
            </Link>
          </div>
        </section>
      </main>
    </LandingLayout>
  );
}
