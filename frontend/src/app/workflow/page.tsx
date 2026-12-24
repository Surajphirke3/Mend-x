"use client";

import React from "react";
import Link from "next/link";
import { Check, ChevronRight, TriangleAlert } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

/** The four steps, each shown with the real piece of the app a worker will see. */
export default function WorkflowPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const pieces = [
    <div key="ask" className="mx-card mx-pad flex flex-col gap-4 items-start">
      <b>{t("fx.label")}</b>
      <span className="mx-lcd mx-lcd-big">ALARM 102</span>
    </div>,
    <div key="pick" className="mx-card mx-pad flex flex-col gap-3">
      <b>{t("fx.pickH")}</b>
      {["Haas VF-4", "Siemens S120"].map((m) => (
        <div key={m} className="fx-machine" style={{ justifyContent: "space-between" }}>
          <b>{m}</b>
          <ChevronRight style={{ color: "var(--mx-brand)" }} />
        </div>
      ))}
    </div>,
    <div key="page" className="mx-card mx-pad">
      <div className="fx-page">
        <b>Haas VF-4, {t("fx.page").replace("{n}", "142")}</b>
        <p style={{ marginBottom: 0 }}>{t("fx.conf.HIGH")}</p>
      </div>
    </div>,
    <div key="fix" className="mx-card mx-pad flex flex-col gap-4">
      <div className="mx-warn">
        <TriangleAlert strokeWidth={2.4} />
        <span>
          <b>{t("fx.danger")}</b>
          {t("ui.home.step1")}
        </span>
      </div>
      {[2, 3].map((n) => (
        <div key={n} className="flex gap-3 items-start" style={{ fontWeight: 600, fontSize: 19 }}>
          <span className="mx-tickbox" style={{ marginTop: 3 }}>
            <Check strokeWidth={3.2} />
          </span>
          {t(`ui.home.step${n}`)}
        </div>
      ))}
    </div>,
  ];

  return (
    <LandingLayout>
      <main>
        <div className="mx-wrap" style={{ paddingBlock: "clamp(32px, 5vw, 72px)" }}>
          <h1 className="mx-h1" style={{ marginBottom: "clamp(28px, 4vw, 56px)" }}>
            {t("ui.nav.how")}
          </h1>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {pieces.map((piece, i) => (
              <li key={i} className="mx-two" style={{ alignItems: "center", paddingBlock: "clamp(24px, 3.4vw, 44px)", borderTop: "1px solid var(--border)" }}>
                <h2 className="mx-h2 flex gap-5 items-baseline" style={{ fontSize: "clamp(23px, 2.5vw, 32px)" }}>
                  <span style={{ color: "var(--mx-brand)" }}>{i + 1}</span>
                  {t(`ui.home.flow${i + 1}`)}
                </h2>
                {piece}
              </li>
            ))}
          </ol>
        </div>
        <section className="mx-cta" style={{ borderBottom: "1px solid var(--mx-deep-2)" }}>
          <div className="mx-wrap mx-cta-in">
            <h2 className="mx-h2">{t("ui.home.ctaH")}</h2>
            <Link href={user ? "/dashboard" : "/login"} className="mx-btn mx-btn-signal mx-btn-big">
              {t("ui.fix")}
            </Link>
          </div>
        </section>
      </main>
    </LandingLayout>
  );
}
