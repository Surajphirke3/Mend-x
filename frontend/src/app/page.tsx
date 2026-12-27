"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Activity, BookOpen, Camera, Check, ChevronDown, CircleHelp, CircleMinus, ListChecks, Lock, MessageSquareText, MonitorSmartphone,
  RotateCcw, Search, SlidersHorizontal, Upload, WifiOff, Wrench, type LucideIcon,
} from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Band, Facts, Go, Sec, useFixHref, type Tint } from "@/components/landing/parts";
import MachineArt, { BookArt } from "@/components/common/MachineArt";
import { useLanguage } from "@/lib/i18n/context";

const BRANDS = ["Haas", "Siemens", "KUKA", "FANUC", "ABB", "Allen-Bradley", "Beckhoff", "Mitsubishi"];

const HOW: [LucideIcon, Tint, string, string][] = [
  [Camera, "sky", "ui.home.flow1", "h.how1"],
  [BookOpen, "sage", "ui.home.flow2", "h.how2"],
  [Search, "honey", "ui.home.flow3", "h.how3"],
  [ListChecks, "coral", "ui.home.flow4", "h.how4"],
];
const SAMPLES: { icon: LucideIcon; tab: string; keys: string[] }[] = [
  { icon: ListChecks, tab: "h.code", keys: ["h.s1q", "h.s1t", "ui.home.step1", "ui.home.step2", "ui.home.step3"] },
  { icon: Camera, tab: "h.photo", keys: ["h.s2q", "ui.p.help.a3t", "ui.home.step1", "h.s2b", "h.s2c"] },
  { icon: MessageSquareText, tab: "h.words", keys: ["h.s3q", "ui.p.help.a6t", "h.s3a", "h.s3b", "h.s3c"] },
];
const WHO: [LucideIcon, Tint, string, string][] = [
  [Wrench, "honey", "h.techs", "h.techsD"],
  [Activity, "sage", "h.managers", "h.managersD"],
  [SlidersHorizontal, "sky", "h.admins", "h.adminsD"],
];
const FLOOR: [LucideIcon, Tint, string][] = [
  [MonitorSmartphone, "sky", "h.anyDevice"],
  [Wrench, "honey", "ui.home.feat2"],
  [WifiOff, "coral", "ui.home.feat3"],
  [Upload, "sage", "ui.home.feat4"],
  [ListChecks, "sky", "ui.home.feat5"],
  [Check, "honey", "ui.home.feat6"],
];
const FAQ = [["ui.home.q1", "ui.home.a1"], ["h.q5", "h.a5"], ["ui.home.q2", "ui.home.a2"], ["ui.home.q3", "ui.home.a3"], ["ui.home.q4", "ui.home.a4"]];

export default function HomePage() {
  const { t } = useLanguage();
  const fix = useFixHref();

  return (
    <LandingLayout>
      <section className="sec first">
        <div className="wrap split" style={{ flexDirection: "row" }}>
          <div className="col in" style={{ gap: 20 }}>
            <h1 className="h1">
              {t("ui.home.h1a")} {t("ui.home.h1b")}
            </h1>
            <p className="lead">{t("ui.home.lead")}</p>
            <div className="cta">
              <Go href={fix} k="ui.fix" />
              <a href="#how" className="btn btn2">{t("ui.home.seeHow")}</a>
            </div>
          </div>
          <HeroMachine />
        </div>
      </section>

      <section className="sec short" style={{ paddingTop: 26, paddingBottom: 26 }}>
        <div className="wrap mute" style={{ flexDirection: "row", flexWrap: "wrap", gap: "6px 26px", fontSize: 16 }}>
          <b style={{ color: "var(--ink)", fontWeight: 600 }}>{t("ui.home.worksWith")}</b>
          {BRANDS.map((b) => <span key={b}>{b}</span>)}
        </div>
      </section>

      <Sec>
        <h2 className="h2">{t("ui.home.problemH")}</h2>
        <Race />
        <p className="mute small-t m0">{t("ui.home.factNote")}</p>
      </Sec>

      <Sec bg="sage">
        <div className="split">
          <div className="col" style={{ gap: 20 }}>
            <h2 className="h2">{t("h.whatH")}</h2>
            <p className="m0" style={{ fontSize: 21, lineHeight: 1.5, fontWeight: 500 }}>{t("h.what1")}</p>
            <p className="lead">{t("h.what2")}</p>
          </div>
          <div><BookArt /></div>
        </div>
      </Sec>

      <Sec id="how" bg="warm">
        <h2 className="h2">{t("ui.nav.how")}</h2>
        <How />
      </Sec>

      <Sec>
        <div className="col" style={{ gap: 12 }}>
          <h2 className="h2">{t("h.seeH")}</h2>
          <p className="lead">{t("h.seeP")}</p>
        </div>
        <Samples />
      </Sec>

      <Sec bg="mix">
        <h2 className="h2">{t("h.trustH")}</h2>
        <Facts
          items={[
            [BookOpen, "sky", "h.t1", "h.t1d"],
            [CircleHelp, "honey", "h.t2", "h.t2d"],
            [CircleMinus, "coral", "h.t3", "h.t3d"],
            [Lock, "sage", "h.t4", "h.t4d"],
          ]}
        />
      </Sec>

      <Sec>
        <h2 className="h2">{t("h.whoH")}</h2>
        <ul className="steps4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
          {WHO.map(([Icon, tint, title, text]) => (
            <li key={title}>
              <div className={`step ${tint}`} style={{ padding: 24, color: "var(--ink)" }}>
                <span className="ic" style={{ color: `var(--${tint}-i)` }}><Icon aria-hidden="true" /></span>
                <div className="min-w-0">
                  <h3 className="h3" style={{ fontSize: 22 }}>{t(title)}</h3>
                  <p style={{ margin: "6px 0 0", fontSize: 17, fontWeight: 400 }}>{t(text)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Sec>

      <Sec bg="cool">
        <h2 className="h2">{t("ui.home.whyH")}</h2>
        <ul className="floor">
          {FLOOR.map(([Icon, tint, k]) => (
            <li key={k}>
              <span className={`ic ic-s ${tint}`}><Icon aria-hidden="true" /></span>
              {t(k)}
            </li>
          ))}
        </ul>
      </Sec>

      <Sec>
        <div className="split">
          <div className="card" style={{ background: "var(--g-ask)", borderRadius: 32, display: "grid", placeItems: "center" }}>
            <Image src="/apex-light.png" alt="" width={340} height={340} className="dark:hidden" style={{ width: "min(100%, 340px)", height: "auto" }} />
            <Image src="/apex-dark.png" alt="" width={340} height={340} className="hidden dark:block" style={{ width: "min(100%, 340px)", height: "auto" }} />
          </div>
          <div className="col" style={{ gap: 18, alignItems: "flex-start" }}>
            <h2 className="h2">{t("ui.home.modelH")}</h2>
            <p className="lead">
              {t("ui.home.modelDesc")} {t("ui.home.fewSeconds")}
            </p>
            <div className="cta">
              <Go href={fix} k="ui.apex.try" />
              <Go href="/models/apex" k="ui.home.learnApex" kind="btn2" />
            </div>
          </div>
        </div>
      </Sec>

      <Sec bg="sage">
        <div className="split" style={{ alignItems: "flex-start" }}>
          <h2 className="h2">{t("ui.home.faqH")}</h2>
          <div style={{ flexGrow: 2 }}>
            {FAQ.map(([q, a], i) => (
              <details key={q} className="qa" open={i === 0}>
                <summary>
                  {t(q)}
                  <ChevronDown size={22} strokeWidth={1.8} aria-hidden="true" />
                </summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </div>
        </div>
      </Sec>

      <Band title="ui.home.ctaH" />
    </LandingLayout>
  );
}

function HeroMachine() {
  const { t } = useLanguage();
  const [fixed, setFixed] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <MachineArt fixed={fixed} />
      <button
        type="button"
        className="chip"
        aria-pressed={fixed}
        onClick={() => setFixed(!fixed)}
        style={{ position: "absolute", left: 0, top: 0, borderRadius: 24, fontSize: 15, maxWidth: "48%", ...(fixed ? { background: "#0f7f72", color: "#fff" } : null) }}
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
      <div key={run} className={`col ${run === 0 ? "wait" : run > 0 ? "run" : ""}`} style={{ gap: 14 }}>
        <div className="card col" style={{ gap: 14 }}>
          <div className="row" style={{ gap: "4px 14px", alignItems: "baseline" }}>
            <b style={{ fontSize: 32, lineHeight: 1.1 }}>{t("h.hours")}</b>
            <span className="mute">{t("ui.home.fact2")}</span>
          </div>
          <div aria-hidden="true" style={{ height: 20, borderRadius: 10, overflow: "hidden", background: "var(--num)" }}>
            <div className="fillbar" style={{ height: "100%", borderRadius: 10, background: "linear-gradient(90deg, #f9edcf 0%, #edb9a3 100%)" }} />
          </div>
        </div>
        <div className="card sky flex items-center" style={{ gap: 18 }}>
          <svg aria-hidden="true" width="80" height="80" viewBox="0 0 80 80" style={{ flex: "none" }}>
            <circle cx="40" cy="40" r="32" fill="#fff" stroke="#c9d8e3" strokeWidth="7" />
            <circle className="ring" cx="40" cy="40" r="32" fill="none" stroke="#0f7f72" strokeWidth="7" strokeLinecap="round" strokeDasharray="201.1" transform="rotate(-90 40 40)" />
            <g className="hand">
              <path d="M40 40V20" stroke="#153d5c" strokeWidth="4" strokeLinecap="round" />
              <circle cx="40" cy="40" r="4" fill="#153d5c" />
            </g>
            <path className="okay" d="M29 41l8 8 15-17" fill="none" stroke="#0f7f72" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="col">
            <b style={{ fontSize: 32, lineHeight: 1.1, color: "var(--navy)" }}>{t("h.secs")}</b>
            <span style={{ color: "var(--ink-2)" }}>{t("ui.home.fact3")}</span>
            <span className="found" style={{ color: "var(--done-i)", fontWeight: 600 }}>{t("h.found")}</span>
          </div>
        </div>
      </div>
      <button type="button" className="chip" style={{ marginTop: 14 }} onClick={() => setRun((n) => Math.max(1, n + 1))}>
        <RotateCcw size={18} aria-hidden="true" />
        {t("h.again")}
      </button>
    </div>
  );
}

function How() {
  const { t } = useLanguage();
  const [k, setK] = useState(0);
  return (
    <ol className="steps4">
      {HOW.map(([Icon, tint, title, text], i) => (
        <li key={title}>
          <button type="button" className={`step${i === k ? " open" : ""}`} aria-expanded={i === k} onClick={() => setK(i)}>
            <span className={`ic ${tint}`}><Icon aria-hidden="true" /></span>
            <span>
              {t(title)}
              {i === k && <span className="more">{t(text)}</span>}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function Samples() {
  const { t } = useLanguage();
  const [k, setK] = useState(0);
  const [ask, title, ...steps] = SAMPLES[k].keys;
  return (
    <>
      <div className="tiles3">
        {SAMPLES.map(({ icon: Icon, tab }, i) => (
          <button key={tab} type="button" className={`chip${i === k ? " on" : ""}`} aria-pressed={i === k} style={{ minHeight: 56, padding: "6px 8px" }} onClick={() => setK(i)}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
            {t(tab)}
          </button>
        ))}
      </div>
      <div key={k} className="split in" style={{ gap: 14, alignItems: "stretch" }} aria-live="polite">
        <div className="card col" style={{ gap: 10, background: "var(--g-ask)" }}>
          <b style={{ fontSize: 16, fontWeight: 600 }}>{t("h.youAsk")}</b>
          <p className="m0" style={{ fontSize: 22, lineHeight: 1.3, fontWeight: 700 }}>{t(ask)}</p>
        </div>
        <div className="card col" style={{ gap: 16, flexGrow: 2 }}>
          <b style={{ fontSize: 16, fontWeight: 600, color: "var(--navy)" }}>{t("h.answers")}</b>
          <h3 className="h3" style={{ fontSize: 24 }}>{t(title)}</h3>
          <ol className="plain col" style={{ gap: 12 }}>
            {steps.map((s, i) => (
              <li key={s} className="flex items-start" style={{ gap: 14, fontSize: 18, lineHeight: 1.4, fontWeight: 500 }}>
                <span className="numdot">{i + 1}</span>
                <span style={{ paddingTop: 3 }}>{t(s)}</span>
              </li>
            ))}
          </ol>
          <p className="m0 mute flex items-center" style={{ gap: 10, fontSize: 16, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
            <BookOpen size={20} style={{ flex: "none" }} aria-hidden="true" />
            {t("h.pageShown")}
          </p>
        </div>
      </div>
    </>
  );
}
