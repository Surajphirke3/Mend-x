"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity, BookOpen, Camera, Check, ChevronDown, CircleHelp, CircleMinus, ListChecks, Lock, MessageSquareText, MonitorSmartphone,
  RotateCcw, Search, SlidersHorizontal, Upload, WifiOff, Wrench, X, type LucideIcon,
} from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { BookPile, FactoryScene, PageFound, StepScreen } from "@/components/landing/HomeArt";
import { CodeFinder, CodeForm, SAMPLES, StopCost, TryRepair } from "@/components/landing/HomeTools";
import { Band, Facts, Go, Sec, useFixHref, type Fact, type Tint } from "@/components/landing/parts";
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
const WHAT: Fact[] = [
  [MessageSquareText, "honey", "h.giveH", "h.giveD"],
  [BookOpen, "sky", "h.readH", "h.readD"],
  [ListChecks, "sage", "h.getH", "h.getD"],
];
const WHO: [LucideIcon, Tint, string, string, string[]][] = [
  [Wrench, "honey", "h.techs", "h.techsD", ["h.wt1", "h.wt2", "h.wt3"]],
  [Activity, "sage", "h.managers", "h.managersD", ["h.wm1", "h.wm2", "h.wm3"]],
  [SlidersHorizontal, "sky", "h.admins", "h.adminsD", ["h.wa1", "h.wa2", "h.wa3"]],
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
  const [code, setCode] = useState("F30002");
  const find = (q: string) => {
    setCode(q);
    document.getElementById("codes")?.scrollIntoView();
  };

  return (
    <LandingLayout>
      <div className="home">
      <section className="sec first">
        <div className="wrap split" style={{ flexDirection: "row" }}>
          <div className="col in" style={{ gap: 20 }}>
            <h1 className="h1">
              {t("ui.home.h1a")} {t("ui.home.h1b")}
            </h1>
            <p className="lead">{t("ui.home.lead")}</p>
            <CodeForm id="code-hero" onFind={find} />
            <div className="cta">
              <Go href={fix} k="ui.fix" />
              <a href="#how" className="btn btn2">{t("ui.home.seeHow")}</a>
            </div>
          </div>
          <HeroMachine />
          <div className="col" style={{ flexBasis: "100%", gap: 14 }}>
            <h2 className="h3">{t("h.waysH")}</h2>
            <div className="three">
              {SAMPLES.map(({ icon: Icon, tab }, i) => (
                <a key={tab} href="#see" className="tile way" onClick={() => setSample(i)}>
                  <span className={`ic ${(["sky", "honey", "coral"] as const)[i]}`}><Icon aria-hidden="true" /></span>
                  <span>
                    {t(tab)}
                    <small className="clamp2">{t(WAYS[i])}</small>
                  </span>
                </a>
              ))}
            </div>
            <p className="m0 mute row" style={{ gap: "4px 22px", fontSize: 16, paddingTop: 6 }}>
              <b style={{ color: "var(--ink)", fontWeight: 600 }}>{t("ui.home.worksWith")}</b>
              {BRANDS.map((b) => <span key={b}>{b}</span>)}
            </p>
          </div>
        </div>
      </section>

      <Sec id="codes" bg="cool">
        <div className="col" style={{ gap: 12 }}>
          <h2 className="h2">{t("h.lkH")}</h2>
          <p className="lead">{t("h.lkP")}</p>
        </div>
        <CodeFinder q={code} setQ={setCode} />
      </Sec>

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
          <div style={{ maxWidth: 460 }}><BookArt /></div>
        </div>
        <Facts items={WHAT} three more />
      </Sec>

      <Sec id="how" bg="warm">
        <h2 className="h2">{t("ui.nav.how")}</h2>
        <How />
      </Sec>

      <Sec id="see">
        <div className="col" style={{ gap: 12 }}>
          <h2 className="h2">{t("h.tryH")}</h2>
          <p className="lead">{t("h.tryP")}</p>
        </div>
        <TryRepair k={sample} setK={setSample} />
      </Sec>

      <Sec bg="mix">
        <div className="col" style={{ gap: 12 }}>
          <h2 className="h2">{t("h.trustH")}</h2>
          <p className="lead">{t("h.trustP")}</p>
        </div>
        <div className="two">
          <Facts
            items={[
              [BookOpen, "sky", "h.t1", "h.t1d"],
              [CircleHelp, "honey", "h.t2", "h.t2d"],
              [CircleMinus, "coral", "h.t3", "h.t3d"],
              [Lock, "sage", "h.t4", "h.t4d"],
            ]}
          />
          <NotFound />
        </div>
      </Sec>

      <Sec>
        <h2 className="h2">{t("h.whoH")}</h2>
        <ul className="three">
          {WHO.map(([Icon, tint, title, text, does]) => (
            <li key={title} className={`card who ${tint}`} style={{ color: "var(--ink)" }}>
              <span className="ic" style={{ color: `var(--${tint}-i)` }}><Icon aria-hidden="true" /></span>
              <div>
                <h3 className="h3" style={{ fontSize: 24 }}>{t(title)}</h3>
                <p style={{ margin: "6px 0 0" }}>{t(text)}</p>
              </div>
              <Ticks keys={does} />
            </li>
          ))}
        </ul>
      </Sec>

      <Sec bg="warm">
        <div className="col" style={{ gap: 12 }}>
          <h2 className="h2">{t("h.costH")}</h2>
          <p className="lead">{t("h.costP")}</p>
        </div>
        <StopCost />
      </Sec>

      <Sec bg="cool">
        <h2 className="h2">{t("ui.home.whyH")}</h2>
        <FactoryScene />
        <div className="floorfacts"><Facts items={FLOOR} three /></div>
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
              {t("ui.home.modelDesc")}
            </p>
            <div className="pc-only"><Ticks keys={["h.wt1", "h.t1", "h.t2", "h.t3"]} /></div>
            <div className="cta">
              <Go href={fix} k="ui.apex.try" />
              <Go href="/models/apex" k="ui.home.learnApex" kind="btn2" />
            </div>
          </div>
        </div>
      </Sec>

      <Sec bg="sage">
        <div className="split faq" style={{ alignItems: "flex-start" }}>
          <div className="col" style={{ gap: 24 }}>
            <h2 className="h2">{t("ui.home.faqH")}</h2>
            <div className="card col" style={{ gap: 14, alignItems: "flex-start" }}>
              <span className="ic honey"><CircleHelp aria-hidden="true" /></span>
              <div>
                <h3 className="h3">{t("h.moreH")}</h3>
                <p className="mute" style={{ margin: "4px 0 0" }}>{t("h.moreP")}</p>
              </div>
              <Go href="/help" k="ui.nav.help" kind="btn2" />
            </div>
          </div>
          <section style={{ flexGrow: 2 }} aria-label={t("ui.home.faqH")}>
            {FAQ.map(([q, a], i) => (
              <details key={q} className="qa" open={i === 0}>
                <summary>
                  {t(q)}
                  <ChevronDown size={22} strokeWidth={1.8} aria-hidden="true" />
                </summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </section>
        </div>
      </Sec>

      <Band title="ui.home.ctaH" lead="h.ctaP" art={<MachineArt fixed decorative />}>
        <Link href="/signup" className="btn" style={{ background: "rgba(255,255,255,.14)", boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.55)", color: "#fff" }}>{t("h.suTitle")}</Link>
      </Band>
      </div>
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
      <div key={run} className={`two grow ${run === 0 ? "wait" : run > 0 ? "run" : ""}`}>
        <div className="card col" style={{ gap: 20 }}>
          <div className="row" style={{ gap: "4px 14px", alignItems: "baseline" }}>
            <b style={{ fontSize: 32, lineHeight: 1.1 }}>{t("h.hours")}</b>
            <span className="mute">{t("ui.home.fact2")}</span>
          </div>
          <div aria-hidden="true" style={{ height: 20, borderRadius: 10, overflow: "hidden", background: "var(--num)" }}>
            <div className="fillbar" style={{ height: "100%", borderRadius: 10, background: "linear-gradient(90deg, #f9edcf 0%, #edb9a3 100%)" }} />
          </div>
          <Ticks keys={BY_HAND} no />
          <BookPile />
        </div>
        <div className="card sky col" style={{ gap: 20, color: "var(--ink)" }}>
          <div className="flex items-center" style={{ gap: 18 }}>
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
            <button type="button" className={`tile w-full flex items-center gap-4${i === k ? " glass" : ""}`} aria-expanded={i === k} onClick={() => setK(i)}>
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
    <div className="card col pc-only" style={{ gap: 18, justifyContent: "center" }}>
      <div className="stage col" style={{ padding: 20, borderRadius: 18, placeItems: "start", gap: 4 }}>
        <b style={{ fontSize: 16, fontWeight: 600 }}>{t("h.youAsk")}</b>
        <span style={{ fontSize: 22, lineHeight: 1.3, fontWeight: 700 }}>{t("h.alarm")} 999</span>
      </div>
      <b style={{ fontSize: 16, fontWeight: 600, color: "var(--navy)" }}>{t("h.answers")}</b>
      <p className="err flex items-center" style={{ gap: 12 }}><CircleMinus size={22} style={{ flex: "none" }} aria-hidden="true" />{t("h.notInManual")}</p>
      <h3 className="h3">{t("h.nfTry")}</h3>
      <ol className="plain col" style={{ gap: 12 }}>
        {["h.nf1", "h.nf2", "h.nf3"].map((x, i) => (
          <li key={x} className="flex items-start" style={{ gap: 14, lineHeight: 1.4, fontWeight: 500 }}>
            <span className="numdot">{i + 1}</span>
            <span style={{ paddingTop: 4 }}>{t(x)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
