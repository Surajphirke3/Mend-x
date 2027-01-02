"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, BookOpen, Camera, Check, CircleHelp, CircleMinus, ListChecks, Lock, MonitorSmartphone, RotateCcw, Search, Upload, WifiOff, Wrench, X, type LucideIcon,
} from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import Glyphs from "@/components/landing/Glyphs";
import { AskArt, BookPile, FactoryScene, PageFound, StepScreen } from "@/components/landing/HomeArt";
import { CodeFinder, SAMPLES, StopCost, TryRepair } from "@/components/landing/HomeTools";
import { Band, Go, Head, Sec, useFixHref, type Fact, type Tint } from "@/components/landing/parts";
import MachineArt, { BookArt } from "@/components/common/MachineArt";
import { useLanguage } from "@/lib/i18n/context";

const BRANDS = ["Haas", "Siemens", "KUKA", "FANUC", "ABB", "Allen-Bradley", "Beckhoff", "Mitsubishi"];

const HOW: [LucideIcon, Tint, string, string][] = [
  [Camera, "sky", "ui.home.flow1", "h.how1"],
  [BookOpen, "sage", "ui.home.flow2", "h.how2"],
  [Search, "honey", "ui.home.flow3", "h.how3"],
  [ListChecks, "coral", "ui.home.flow4", "h.how4"],
];
const WAYS = ["h.s1q", "h.s2short", "h.s3q"];
const BY_HAND = ["h.b1", "h.b2", "h.b3"];
const WITH_US = ["ui.home.flow1", "ui.home.flow3", "ui.home.flow4"];
const WHAT = [["h.giveH", "h.giveD"], ["h.readH", "h.readD"], ["h.getH", "h.getD"]];
const WHO: [title: string, text: string, does: string[]][] = [
  ["h.techs", "h.techsD", ["h.wt1", "h.wt2", "h.wt3"]],
  ["h.managers", "h.managersD", ["h.wm1", "h.wm2", "h.wm3"]],
  ["h.admins", "h.adminsD", ["h.wa1", "h.wa2", "h.wa3"]],
];
const FLOOR: Fact[] = [
  [MonitorSmartphone, "sky", "h.anyDevice", "h.fd1"],
  [Wrench, "honey", "ui.home.feat2", "h.fd2"],
  [WifiOff, "coral", "ui.home.feat3", "h.fd3"],
  [Upload, "sage", "ui.home.feat4", "h.fd4"],
  [ListChecks, "sky", "ui.home.feat5", "h.fd5"],
  [Check, "honey", "ui.home.feat6", "h.fd6"],
];
const FAQ = [["ui.home.q1", "ui.home.a1"], ["h.q5", "h.a5"], ["ui.home.q2", "ui.home.a2"], ["ui.home.q3", "ui.home.a3"], ["ui.home.q4", "ui.home.a4"], ["h.q6", "h.a6"]];

function Ticks({ keys, no }: { keys: string[]; no?: boolean }) {
  const { t } = useLanguage();
  const Icon = no ? X : Check;
  return (
    <ul className="ticks">
      {keys.map((k) => (
        <li key={k}><Icon style={{ color: no ? "var(--coral-i)" : "var(--done)" }} aria-hidden="true" />{t(k)}</li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  const { t } = useLanguage();
  const fix = useFixHref();
  const [sample, setSample] = useState(0);

  return (
    <LandingLayout>
      <section className="hero">
        <Glyphs />
        <div className="wrap">
          <div className="hero-top">
            <h1 className="h1 up">
              {t("ui.home.h1a")} <span className="rot">{t("ui.home.h1b")}</span>
            </h1>
            <div className="hero-side up" style={{ "--k": 2 } as React.CSSProperties}>
              <p className="lead">{t("ui.home.lead")}</p>
              <div className="cta">
                <Go href={fix} k="ui.fix" />
                <a href="#how" className="btn btn2">{t("ui.home.seeHow")}</a>
              </div>
            </div>
          </div>
          <div className="up" style={{ "--k": 4 } as React.CSSProperties}>
            <CodeFinder />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="teams">
            <p>{t("ui.home.worksWith")}</p>
            <ul>{BRANDS.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
          <h2 className="sr">{t("h.waysH")}</h2>
          <div className="stats">
            {SAMPLES.map(({ tab }, i) => (
              <a key={tab} href="#see" onClick={() => setSample(i)}>
                <b>{t(tab)} <ArrowRight size={28} strokeWidth={1.8} aria-hidden="true" /></b>
                <span>{t(WAYS[i])}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Sec>
        <Head title="h.whatH" lead="h.what2" />
        <div className="bento">
          <div className="bx wide full">
            <p className="h3" style={{ fontSize: "clamp(22px, 2.3vw, 30px)" }}>{t("h.what1")}</p>
            <HeroMachine />
          </div>
        </div>
        <ol className="steps">
          {WHAT.map(([title, text], i) => (
            <li key={title}>
              <div className="step-art" aria-hidden="true">{i === 0 ? <AskArt kind={0} /> : i === 1 ? <BookArt /> : <PageFound />}</div>
              <span className="step-n">0{i + 1}</span>
              <h3 className="h3">{t(title)}</h3>
              <p>{t(text)}</p>
            </li>
          ))}
        </ol>
      </Sec>

      <Sec>
        <Head tag="ui.home.problemTag" title="ui.home.problemH" lead="ui.home.factNote" />
        <Race />
      </Sec>

      <Sec id="how">
        <Head tag="ui.home.stepsTag" title="ui.nav.how" />
        <How />
      </Sec>

      <Sec id="see">
        <Head tag="h.example" title="h.tryH" lead="h.tryP" />
        <TryRepair k={sample} setK={setSample} />
      </Sec>

      <Sec>
        <Head title="h.trustH" lead="h.trustP" />
        <ul className="bento">
          <li className="bx wide">
            <div>
              <h3 className="h3">{t("h.t3")}</h3>
              <p>{t("h.t3d")}</p>
            </div>
            <NotFound />
          </li>
          <li className="bx">
            <span className="ic sky"><BookOpen aria-hidden="true" /></span>
            <h3 className="h3" style={{ marginTop: "auto" }}>{t("h.t1")}</h3>
            <p>{t("h.t1d")}</p>
          </li>
          <li className="bx half">
            <span className="ic honey"><CircleHelp aria-hidden="true" /></span>
            <h3 className="h3">{t("h.t2")}</h3>
            <p>{t("h.t2d")}</p>
          </li>
          <li className="bx half ink">
            <span className="ic sage"><Lock aria-hidden="true" /></span>
            <h3 className="h3">{t("h.t4")}</h3>
            <p>{t("h.t4d")}</p>
          </li>
        </ul>
      </Sec>

      <Sec short>
        <Head center title="h.c4" lead="h.c4d" />
      </Sec>
      <Languages />

      <Sec>
        <Head title="h.whoH" />
        <ul className="plans">
          {WHO.map(([title, text, does], i) => (
            <li key={title} className={`plan${i === 0 ? " star" : ""}`}>
              <div>
                <h3 className="h3" style={{ fontSize: 30 }}>{t(title)}</h3>
                <p className="mute" style={{ margin: "8px 0 0" }}>{t(text)}</p>
              </div>
              <div style={{ marginTop: "auto" }}><Ticks keys={does} /></div>
            </li>
          ))}
        </ul>
      </Sec>

      <Sec>
        <Head title="h.costH" lead="h.costP" />
        <StopCost />
      </Sec>

      <Sec>
        <Head tag="ui.home.whyTag" title="ui.home.whyH" />
        <div className="frame"><FactoryScene /></div>
        <ul className="bento">
          {FLOOR.map(([Icon, tint, title, text]) => (
            <li key={title} className="bx">
              <span className={`ic ${tint}`}><Icon aria-hidden="true" /></span>
              <h3 className="h3">{t(title)}</h3>
              <p>{t(text)}</p>
            </li>
          ))}
        </ul>
      </Sec>

      <Sec>
        <div className="split">
          <div className="art">
            <div className="card" style={{ padding: 24 }}>
              <Image src="/apex-light.png" alt="" width={340} height={340} className="dark:hidden" style={{ width: "min(100%, 340px)", height: "auto" }} />
              <Image src="/apex-dark.png" alt="" width={340} height={340} className="hidden dark:block" style={{ width: "min(100%, 340px)", height: "auto" }} />
            </div>
          </div>
          <div className="col" style={{ gap: 20, alignItems: "flex-start" }}>
            <div>
              <p className="eyebrow">{t("ui.home.modelTag")}</p>
              <h2 className="h2">{t("ui.home.modelH")}</h2>
            </div>
            <p className="lead">{t("ui.home.modelDesc")}</p>
            <Ticks keys={["h.wt1", "h.t1", "h.t2", "h.t3"]} />
            <div className="cta" style={{ marginTop: 8 }}>
              <Go href={fix} k="ui.apex.try" />
              <Go href="/models/apex" k="ui.home.learnApex" kind="btn2" />
            </div>
          </div>
        </div>
      </Sec>

      <Sec>
        <div className="faq">
          <div className="col" style={{ gap: 24, alignItems: "flex-start" }}>
            <h2 className="h2" style={{ maxWidth: "12ch" }}>{t("ui.home.faqH")}</h2>
            <div>
              <h3 className="h3">{t("h.moreH")}</h3>
              <p className="mute" style={{ margin: "6px 0 16px" }}>{t("h.moreP")}</p>
              <Go href="/help" k="ui.nav.help" kind="btn2" />
            </div>
          </div>
          <section aria-label={t("ui.home.faqH")}>
            {FAQ.map(([q, a], i) => (
              <details key={q} className="qa" open={i === 0}>
                <summary>{t(q)}</summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </section>
        </div>
      </Sec>

      <Band title="ui.home.ctaH" lead="h.ctaP">
        <Link href="/signup" className="btn btn2">{t("h.suTitle")}</Link>
      </Band>
    </LandingLayout>
  );
}

const HUES = ["rust", "sky", "teal", "green", "lilac", "sand"];

/** The ten languages in two moving rows. Tap one to read the whole site in it. */
function Languages() {
  const { t, language, languages, setLanguage } = useLanguage();
  const list = (hidden: boolean) => (
    <ul key={String(hidden)} aria-hidden={hidden || undefined}>
      {languages.map((l, i) => (
        <li key={l.code}>
          <button type="button" lang={l.code} tabIndex={hidden ? -1 : undefined} aria-pressed={l.code === language} onClick={() => setLanguage(l.code)} style={{ "--c": `var(--c-${HUES[i % HUES.length]})` } as React.CSSProperties}>
            <i className="dot" /> {l.nativeName}
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <div role="group" aria-label={t("nav.language", "Language")} style={{ marginTop: "clamp(28px, 3vw, 44px)" }}>
      <div className="marquee">{[list(false), list(true)]}</div>
      <div className="marquee back" aria-hidden="true" inert>{[list(false), list(true)]}</div>
    </div>
  );
}

function HeroMachine() {
  const { t } = useLanguage();
  const [fixed, setFixed] = useState(false);
  return (
    <div className="art" style={{ position: "relative" }}>
      <div style={{ width: "min(100%, 440px)" }}><MachineArt fixed={fixed} /></div>
      <button
        type="button"
        className="chip"
        aria-pressed={fixed}
        onClick={() => setFixed(!fixed)}
        style={{ position: "absolute", left: 14, top: 14, maxWidth: "48%", ...(fixed ? { background: "#128a61", color: "#fff" } : null) }}
      >
        {fixed && <Check size={18} aria-hidden="true" />}
        {t(fixed ? "h.runAgain" : "h.tapFix")}
      </button>
    </div>
  );
}

/** 4.5 hours by hand against 8 seconds. Plays once when it comes into view, then only on request. */
function Race() {
  const { t } = useLanguage();
  const box = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(-1); // -1 finished picture, 0 waiting, 1+ playing

  useEffect(() => {
    if (!box.current || !("IntersectionObserver" in window)) return;
    setRun(0);
    const eye = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          eye.disconnect();
          setRun(1);
        }
      },
      { threshold: 0.6 }
    );
    eye.observe(box.current);
    return () => eye.disconnect();
  }, []);

  return (
    <div ref={box}>
      <div key={run} className={`plans ${run === 0 ? "wait" : run > 0 ? "run" : ""}`} style={{ "--n": 2 } as React.CSSProperties}>
        <div className="plan">
          <div>
            <b className="price">{t("h.hours")}</b>
            <p className="mute" style={{ margin: "8px 0 0" }}>{t("ui.home.fact2")}</p>
          </div>
          <div className="track" aria-hidden="true"><div className="fillbar" /></div>
          <Ticks keys={BY_HAND} no />
          <BookPile />
        </div>
        <div className="plan star">
          <div className="flex items-start justify-between" style={{ gap: 18 }}>
            <div>
              <b className="price">{t("h.secs")}</b>
              <p className="mute" style={{ margin: "8px 0 0" }}>{t("ui.home.fact3")}</p>
            </div>
            <svg aria-hidden="true" width="64" height="64" viewBox="0 0 80 80" style={{ flex: "none" }}>
              <circle cx="40" cy="40" r="32" fill="none" stroke="var(--num)" strokeWidth="7" />
              <circle className="ring" cx="40" cy="40" r="32" fill="none" stroke="var(--done)" strokeWidth="7" strokeLinecap="round" strokeDasharray="201.1" transform="rotate(-90 40 40)" />
              <g className="hand">
                <path d="M40 40V20" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
                <circle cx="40" cy="40" r="4" fill="var(--ink)" />
              </g>
              <path className="okay" d="M29 41l8 8 15-17" fill="none" stroke="var(--done)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="tag ok found" style={{ alignSelf: "flex-start" }}>{t("h.found")}</span>
          <Ticks keys={WITH_US} />
          <PageFound />
        </div>
      </div>
      <button type="button" className="chip" style={{ marginTop: 14 }} onClick={() => setRun((n) => Math.max(1, n + 1))}>
        <RotateCcw size={18} aria-hidden="true" />
        {t("h.again")}
      </button>
    </div>
  );
}

/** Tap a step to see what the screen shows then. */
function How() {
  const { t } = useLanguage();
  const [k, setK] = useState(0);
  return (
    <div className="two how">
      <ol className="plain col" style={{ gap: 12, justifyContent: "center" }}>
        {HOW.map(([Icon, tint, title, text], i) => (
          <li key={title}>
            <button type="button" className="tile w-full flex items-center gap-4" style={i === k ? { boxShadow: "inset 0 0 0 2px var(--ink)" } : undefined} aria-expanded={i === k} onClick={() => setK(i)}>
              <span className={`ic ${tint}`}><Icon aria-hidden="true" /></span>
              <span style={{ fontSize: 19 }}>
                {t(title)}
                {i === k && <span className="more">{t(text)}</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <StepScreen step={k} />
    </div>
  );
}

/** The honest answer when a code is not in the manual. */
function NotFound() {
  const { t } = useLanguage();
  return (
    <div className="art" style={{ padding: 20 }}>
      <div className="card col w-full" style={{ gap: 14, borderRadius: 18 }}>
        <div className="flex items-baseline justify-between" style={{ gap: 12 }}>
          <span className="mute small-t">{t("h.youAsk")}</span>
          <b className="mono" style={{ fontWeight: 500 }}>{t("h.alarm")} 999</b>
        </div>
        <div>
          <span className="mute small-t">{t("h.answers")}</span>
          <p className="err flex items-center" style={{ gap: 12, marginTop: 6 }}><CircleMinus size={22} style={{ flex: "none" }} aria-hidden="true" />{t("h.notInManual")}</p>
        </div>
        <b style={{ fontWeight: 600 }}>{t("h.nfTry")}</b>
        <ol className="plain col" style={{ gap: 10 }}>
          {["h.nf1", "h.nf2", "h.nf3"].map((x, i) => (
            <li key={x} className="flex items-start" style={{ gap: 12, fontSize: 16, lineHeight: 1.4 }}>
              <span className="numdot">{i + 1}</span>
              <span style={{ paddingTop: 4 }}>{t(x)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
