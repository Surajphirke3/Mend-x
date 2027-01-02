"use client";

import { ArrowRight, BookOpen, Check, Globe, ListChecks, Lock, Search, Wrench } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Band, Facts, Go, Head, Hero, Sec, useFixHref } from "@/components/landing/parts";
import { useLanguage } from "@/lib/i18n/context";

export default function WhyPage() {
  const { t } = useLanguage();
  const fix = useFixHref();
  return (
    <LandingLayout>
      <Hero title="h.whyH" lead="h.whyP">
        <Go href={fix} k="ui.fix" />
        <Go href="/watch" k="h.watch" kind="btn2" />
      </Hero>
      <Sec short>
        <Head title="h.slowH" />
        <Facts items={[[BookOpen, "sky", "h.w1", "h.w1d"], [Wrench, "honey", "h.w2", "h.w2d"], [Search, "sage", "h.w3", "h.w3d"], [ListChecks, "sky", "h.w4", "h.w4d"]]} />
      </Sec>
      <Sec short>
        <Head title="h.changeH" />
        <Facts items={[[ArrowRight, "sage", "h.c1", "h.c1d"], [Check, "sage", "h.c2", "h.c2d"], [Lock, "honey", "h.c3", "h.c3d"], [Globe, "sky", "h.c4", "h.c4d"]]} />
      </Sec>
      <Band title="h.fasterH" />
    </LandingLayout>
  );
}
