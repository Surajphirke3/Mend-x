"use client";

import { Activity, Lock, Wrench } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Band, Facts, Go, Head, Hero, OpenSteps, Sec } from "@/components/landing/parts";
import { useLanguage } from "@/lib/i18n/context";

export default function HowItWorksPage() {
  const { t } = useLanguage();
  return (
    <LandingLayout>
      <Hero title="h.howH" lead="h.howP">
        <Go href="/watch" k="h.watch" />
        <Go href="/architecture" k="h.lookIn" kind="btn2" />
      </Hero>
      <Sec short>
        <Head title="h.fourH" />
        <OpenSteps items={[["h.f1", "h.f1d"], ["h.f2", "h.f2d"], ["h.f3", "h.f3d"], ["h.f4", "h.f4d"]]} />
      </Sec>
      <Sec short>
        <Head title="h.whoDoes" />
        <Facts items={[[Wrench, "honey", "h.techs", "h.techsD"], [Activity, "sage", "h.managers", "h.managersD"], [Lock, "sky", "h.admins", "h.adminsD"]]} />
      </Sec>
      <Band title="h.tryM" />
    </LandingLayout>
  );
}
