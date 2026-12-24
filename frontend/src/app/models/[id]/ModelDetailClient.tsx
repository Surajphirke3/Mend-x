"use client";

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, X } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { getModel } from "@/lib/models";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const NUMBERS = [
  { value: "2.6 s", label: "ui.apex.n1" },
  { value: "99.4%", label: "ui.apex.n2" },
  { value: "4B", label: "ui.apex.n3" },
  { value: "16k", label: "ui.apex.n4" },
];
const ABILITIES = [1, 2, 3, 4, 5, 6];
const BEST_FOR = ["ui.apex.b1", "ui.apex.b2", "ui.apex.b3", "ui.apex.b4"];

export default function ModelDetailClient({ modelId }: { modelId: string }) {
  const model = getModel(modelId);
  if (!model) notFound();
  const { user } = useAuth();
  const { t } = useLanguage();
  const fixHref = user ? "/dashboard" : "/login";

  return (
    <LandingLayout>
      <main>
        <div className="mx-wrap">
          <section className="mx-section" style={{ alignItems: "flex-start" }}>
            <h1 className="mx-h1">
              {t("ui.apex.meet")} {model.name}.
            </h1>
            <p className="mx-lead">{t("ui.apex.lead")}</p>
            <Link href={fixHref} className="mx-btn mx-btn-primary mx-btn-big">
              {t("ui.apex.try")}
            </Link>
          </section>

          <section className="mx-section">
            <h2 className="mx-h2">{t("ui.apex.doH")}</h2>
            <div className="mx-three" style={{ rowGap: 40 }}>
              {ABILITIES.map((n) => (
                <div key={n}>
                  <h3 className="mx-h3">{t(`ui.apex.a${n}t`)}</h3>
                  <p>{t(`ui.apex.a${n}`)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mx-section">
            <div className="mx-two">
              <h2 className="mx-h2">{t("ui.apex.useH")}</h2>
              <ul className="mx-list">
                {BEST_FOR.map((b) => (
                  <li key={b}>
                    <Check />
                    {t(b)}
                  </li>
                ))}
                <li style={{ fontWeight: 400, color: "var(--text-muted)" }}>
                  <X style={{ color: "inherit" }} />
                  {t("ui.apex.not")}: {t("ui.apex.no1")}
                </li>
              </ul>
            </div>
          </section>

          <section className="mx-section">
            <h2 className="mx-h2">{t("ui.apex.engH")}</h2>
            <dl className="mx-specs">
              {NUMBERS.map((n) => (
                <div key={n.label}>
                  <dt>{t(n.label)}</dt>
                  <dd>{n.value}</dd>
                </div>
              ))}
              {model.specs.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            <p className="m-0 mx-small mx-muted">{t("ui.apex.numNote")}</p>
          </section>
        </div>

        <section className="mx-cta" style={{ borderBottom: "1px solid var(--mx-deep-2)" }}>
          <div className="mx-wrap mx-cta-in">
            <h2 className="mx-h2">{t("ui.apex.ctaH")}</h2>
            <Link href={fixHref} className="mx-btn mx-btn-signal mx-btn-big">
              {t("ui.fix")}
            </Link>
          </div>
        </section>
      </main>
    </LandingLayout>
  );
}
