"use client";

import { Globe, Server, WifiOff } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Band, Facts, Go, Hero, OpenSteps, Sec } from "@/components/landing/parts";
import { useLanguage } from "@/lib/i18n/context";

const PARTS = [1, 2, 3, 4, 5, 6, 7, 8].map((n): [string, string] => [`h.p${n}`, `h.p${n}d`]);

export default function InsidePage() {
  const { t } = useLanguage();
  return (
    <LandingLayout>
      <Hero title="h.insideH" lead="h.insideP">
        <Go href="/watch" k="h.watch" />
        <Go href="/workflow" k="ui.nav.how" kind="btn2" />
      </Hero>
      <Sec bg="warm" short>
        <h2 className="h2">{t("h.pdfH")}</h2>
        <OpenSteps items={PARTS} />
      </Sec>
      <Sec short>
        <h2 className="h2">{t("h.whereH")}</h2>
        <Facts items={[[Globe, "sky", "h.r1", "h.r1d"], [Server, "sage", "h.r2", "h.r2d"], [WifiOff, "honey", "h.r3", "h.r3d"]]} />
      </Sec>
      <Band title="h.tryF" />
    </LandingLayout>
  );
}
