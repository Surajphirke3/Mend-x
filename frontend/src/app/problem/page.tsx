"use client";

import React from "react";
import Link from "next/link";
import LandingLayout from "@/components/landing/LandingLayout";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const FACTS = [
  { value: "$260K", label: "ui.home.fact1" },
  { value: "4.5 h", label: "ui.home.fact2" },
  { value: "8 s", label: "ui.home.fact3" },
];
const EXAMPLES = [1, 2, 3].map((n) => ({ q: `ui.apex.ex${n}q`, a: `ui.apex.ex${n}a` }));

export default function ProblemPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  return (
    <LandingLayout>
      <main>
        <div className="mx-wrap">
          <section className="mx-section">
            <h1 className="mx-h1" style={{ maxWidth: "14em" }}>
              {t("ui.home.problemH")}
            </h1>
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
          <section className="mx-section">
            <h2 className="mx-h2">{t("ui.apex.exTag")}</h2>
            <div>
              {EXAMPLES.map((e) => (
                <div key={e.q} className="mx-two" style={{ paddingBlock: 26, borderTop: "1px solid var(--border)" }}>
                  <h3 className="mx-h3">{t(e.q)}</h3>
                  <p className="m-0" style={{ fontSize: 19 }}>
                    {t(e.a)}
                  </p>
                </div>
              ))}
            </div>
          </section>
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
