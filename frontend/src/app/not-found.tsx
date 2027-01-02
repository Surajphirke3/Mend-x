"use client";

import LandingLayout from "@/components/landing/LandingLayout";
import { Go, useFixHref } from "@/components/landing/parts";
import MachineArt from "@/components/common/MachineArt";
import { useLanguage } from "@/lib/i18n/context";

export default function NotFound() {
  const { t } = useLanguage();
  const fix = useFixHref();
  return (
    <LandingLayout>
      <section className="sec first">
        <div className="wrap split" style={{ flexDirection: "row" }}>
          <div className="col" style={{ gap: 20 }}>
            <h1 className="h1">{t("h.nfH")}</h1>
            <p className="lead">{t("h.nfP")}</p>
            <div className="cta">
              <Go href={fix} k="ui.fix" />
              <Go href="/" k="h.home" kind="btn2" />
            </div>
          </div>
          <div className="art"><MachineArt decorative /></div>
        </div>
      </section>
    </LandingLayout>
  );
}
