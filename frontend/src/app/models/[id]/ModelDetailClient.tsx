"use client";

import Image from "next/image";
import { BookOpen, Lock, ScanSearch, Wrench } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Band, Facts, Go, Sec, useFixHref } from "@/components/landing/parts";
import { useLanguage } from "@/lib/i18n/context";

export default function ModelDetailClient() {
  const { t } = useLanguage();
  const fix = useFixHref();
  return (
    <LandingLayout>
      <section className="sec first">
        <div className="wrap split" style={{ flexDirection: "row" }}>
          <div className="col in" style={{ gap: 20 }}>
            <h1 className="h1">Apex</h1>
            <p className="lead">{t("h.apexP")}</p>
            <div className="cta">
              <Go href={fix} k="ui.p.search.ask" />
              <Go href="/architecture" k="h.lookIn" kind="btn2" />
            </div>
          </div>
          <div style={{ display: "grid", placeItems: "center" }}>
            <Image src="/apex-light.png" alt="" width={420} height={420} priority className="dark:hidden" style={{ width: "min(100%, 420px)", height: "auto" }} />
            <Image src="/apex-dark.png" alt="" width={420} height={420} className="hidden dark:block" style={{ width: "min(100%, 420px)", height: "auto" }} />
          </div>
        </div>
      </section>
      <Sec bg="warm">
        <h2 className="h2">{t("h.apexDoes")}</h2>
        <Facts items={[[BookOpen, "sky", "h.x1", "h.x1d"], [ScanSearch, "sage", "h.x2", "h.x2d"], [Wrench, "honey", "h.x3", "h.w3d"], [Lock, "coral", "h.t4", "h.x4d"]]} />
      </Sec>
      <Sec>
        <div className="split">
          <div className="col" style={{ gap: 16 }}>
            <h2 className="h2">{t("h.unkH")}</h2>
            <p className="lead">{t("h.unkP")}</p>
          </div>
          <div className="card" style={{ background: "var(--g-ask)" }}>
            <b style={{ fontSize: 16, fontWeight: 600 }}>{t("h.example")}</b>
            <p style={{ margin: "10px 0 0", fontSize: 22, lineHeight: 1.35, fontWeight: 700 }}>{t("h.unkEx")}</p>
          </div>
        </div>
      </Sec>
      <Band title="ui.apex.ctaH" />
    </LandingLayout>
  );
}
