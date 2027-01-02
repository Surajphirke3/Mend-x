"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Activity, BookOpen, Cable, Camera, Check, Droplets, ListChecks, Lock, MessageSquareText, Move, OctagonX, RotateCcw, Search, Thermometer, TriangleAlert, Wrench, Zap, type LucideIcon } from "lucide-react";
import ReadAloud from "@/components/common/ReadAloud";
import { AskArt } from "@/components/landing/HomeArt";
import { useFixHref, type Tint } from "@/components/landing/parts";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import type { SupportedLanguage } from "@/lib/i18n/translations";
import { UI_STRINGS } from "@/lib/i18n/ui";

/** The codes explained on the help page, texts ui.p.help.a1 to a6. */
const CODES: [code: string, icon: LucideIcon, tint: Tint][] = [
  ["E-04 / 104", Thermometer, "coral"],
  ["AL-24", Cable, "sky"],
  ["F30002", Zap, "honey"],
  ["HYD-LOW-01", Droplets, "sky"],
  ["AXIS-LAG-08", Move, "sage"],
  ["EMERG-STOP-00", OctagonX, "coral"],
];
const EXAMPLE = "F30002";
const plain = (s: string) => s.toLowerCase().replace(/[\s\-_/.:#]+/g, "");

const APP = [
  { href: "/fix", k: "ui.tab.fix", icon: Wrench },
  { href: "/documents", k: "ui.tab.manuals", icon: BookOpen },
  { href: "/search", k: "ui.tab.search", icon: Search },
  { href: "/status", k: "ui.tab.status", icon: Activity },
];
const HUES = ["rust", "sky", "teal", "green", "lilac", "sand"];

/** The product window in the hero: pick or type a code on the left, read what it means on the right. */
export function CodeFinder() {
  const { t, language, languages, setLanguage } = useLanguage();
  const { user } = useAuth();
  const fix = useFixHref();
  const [q, setQ] = useState(EXAMPLE);
  const rows = CODES.map(([code, Icon, tint], i) => ({ code, Icon, tint, k: `ui.p.help.a${i + 1}` }));
  // "Alarm 104", "error 104" and "104" all mean the same
  const typed = plain(q);
  const word = [plain(t("h.alarm")), "alarm", "error", "fault", "code"].find((w) => typed.length > w.length && typed.startsWith(w) && /\d/.test(typed));
  const want = word ? typed.slice(word.length) : typed;
  // The code first, then the words
  const hit = rows.find((r) => r.code.split("/").some((c) => plain(c) === want))
    ?? (want.length > 1 ? rows.find((r) => plain(`${r.code} ${t(`${r.k}s`)} ${t(`${r.k}t`)}`).includes(want)) : undefined);

  // On phones the codes are one sideways row: keep the chosen one in view
  const list = useRef<HTMLDivElement>(null);
  const code = hit?.code;
  useEffect(() => {
    const on = list.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (on && list.current) list.current.scrollLeft = on.offsetLeft - list.current.offsetLeft - 16;
  }, [code, language]);

  return (
    <div className="frame">
      <section className="win" aria-labelledby="codes-h">
        <div className="win-side">
          <p className="workspace"><i /><span><b>Mend-x</b><small>{t("ui.p.search.allMachines")}</small></span></p>
          <nav className="col" style={{ gap: 2 }} aria-label={t("h.dashboard")}>
            {APP.map(({ href, k, icon: Icon }) => (
              <Link key={href} href={user ? href : "/login"}><Icon aria-hidden="true" />{t(k)}</Link>
            ))}
          </nav>
          <div role="group" aria-label={t("nav.language", "Language")}>
            <p className="win-label">{t("nav.language", "Language")}</p>
            {languages.map((l, i) => (
              <button key={l.code} type="button" lang={l.code} className={l.code === language ? "on" : ""} aria-pressed={l.code === language} onClick={() => setLanguage(l.code)}>
                <i className="dot" style={{ "--c": `var(--c-${HUES[i % HUES.length]})` } as CSSProperties} />{l.nativeName}
              </button>
            ))}
          </div>
        </div>

        <div className="win-list">
          <div className="win-find">
            <label className="lbl" htmlFor="code-find">{t("h.lkIn")}</label>
            <input id="code-find" className="inp" value={q} onChange={(e) => setQ(e.target.value)} onFocus={(e) => e.target.select()} autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="search" maxLength={60} />
          </div>
          <div ref={list} className="strings" role="group" aria-label={t("ui.p.help.codesH")}>
            {rows.map((r) => (
              <button key={r.code} type="button" className="string" aria-pressed={r === hit} onClick={() => setQ(r.code)}>
                <span className="mono">{r.code}</span>
                <b>{t(`${r.k}t`)}</b>
              </button>
            ))}
          </div>
        </div>

        <div className="detail">
          <div className="detail-bar">
            <p className="live"><i />{t("h.lkP")}</p>
            <Link href={fix} className="btn barbtn">{t("h.lkAsk")}</Link>
          </div>
          <h2 id="codes-h" className="sr">{t("h.lkH")}</h2>
          <div aria-live="polite">
            {hit ? (
              <div key={hit.code} className="in">
                <div className="source">
                  <span className="mono">{hit.code}</span>
                  <h3 className="ttl">{t(`${hit.k}t`)}</h3>
                  <span className="pilltag">{t(`${hit.k}s`)}</span>
                </div>
                <ul className="rows">
                  <li><span className={`ic ic-s ${hit.tint}`}><hit.Icon aria-hidden="true" /></span><span><b>{t("ui.p.help.colCause")}</b>{t(`${hit.k}c`)}</span></li>
                  <li><span className="ic ic-s sage"><Wrench aria-hidden="true" /></span><span><b>{t("ui.p.help.colAction")}</b>{t(`${hit.k}a`)}</span></li>
                  <li className="honey" style={{ alignItems: "center", fontWeight: 500 }}><Lock size={20} style={{ flex: "none", margin: "0 11px" }} aria-hidden="true" />{t("h.lockFirst")}</li>
                </ul>
              </div>
            ) : (
              <div className="source in">
                <span className="mono">{q.trim() || "–"}</span>
                <h3 className="ttl">{t("h.lkNone")}</h3>
                <p className="mute" style={{ margin: "10px 0 0" }}>{t("h.lkNoneP")}</p>
              </div>
            )}
          </div>
          <p className="detail-foot" style={{ marginBottom: 0 }}><TriangleAlert size={20} style={{ flex: "none" }} aria-hidden="true" />{t("h.lkWarn")}</p>
        </div>
      </section>
    </div>
  );
}

export const SAMPLES: { icon: LucideIcon; tab: string; keys: string[] }[] = [
  { icon: ListChecks, tab: "h.code", keys: ["h.s1q", "h.s1t", "ui.home.step1", "ui.home.step2", "ui.home.step3"] },
  { icon: Camera, tab: "h.photo", keys: ["h.s2q", "ui.p.help.a3t", "ui.home.step1", "h.s2b", "h.s2c"] },
  { icon: MessageSquareText, tab: "h.words", keys: ["h.s3q", "ui.p.help.a6t", "h.s3a", "h.s3b", "h.s3c"] },
];

/** Three sample faults to tick through, in any of the ten languages. */
export function TryRepair({ k, setK }: { k: number; setK: (n: number) => void }) {
  const { t, language, languages } = useLanguage();
  const [picked, setPicked] = useState<SupportedLanguage | null>(null);
  const lang = picked ?? language;
  return (
    <div className="col" style={{ gap: 16 }}>
      <div className="seg" style={{ "--n": SAMPLES.length, "--i": k, width: "100%", maxWidth: 480 } as CSSProperties}>
        {SAMPLES.map(({ icon: Icon, tab }, i) => (
          <button key={tab} type="button" className={`chip${i === k ? " on" : ""}`} aria-pressed={i === k} onClick={() => setK(i)}>
            <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
            {t(tab)}
          </button>
        ))}
      </div>
      <div className="frame">
        <div key={k} className="win pair">
          <div className="win-list" style={{ background: "var(--side)", padding: 24, gap: 10 }}>
            <span className="mute">{t("h.youAsk")}</span>
            <p className="h3">{t(SAMPLES[k].keys[0])}</p>
            <div className="art" style={{ padding: 16, borderRadius: 16 }}><AskArt kind={k} /></div>
            <label className="lbl" htmlFor="try-lang" style={{ margin: "auto 0 0", paddingTop: 10 }}>{t("h.showIn")}</label>
            <select id="try-lang" className="inp" value={lang} onChange={(e) => setPicked(e.target.value as SupportedLanguage)}>
              {languages.map((l) => <option key={l.code} value={l.code}>{l.nativeName}</option>)}
            </select>
          </div>
          <Steps keys={SAMPLES[k].keys.slice(1)} lang={lang} />
        </div>
      </div>
    </div>
  );
}

function Steps({ keys: [title, ...steps], lang }: { keys: string[]; lang: SupportedLanguage }) {
  const { t } = useLanguage();
  const [done, setDone] = useState<string[]>([]);
  const say = (k: string) => UI_STRINGS[k]?.[lang] ?? t(k);
  const all = done.length === steps.length;
  const next = steps.find((s) => !done.includes(s));
  return (
    <div className="col" style={{ gap: 14, padding: 24 }}>
      <div className="flex items-start justify-between" style={{ gap: 12, flexWrap: "wrap" }}>
        <h3 className="h3" lang={lang} style={{ fontSize: 28 }}>{say(title)}</h3>
        <ReadAloud lang={lang} lines={[title, ...steps].map(say)} />
      </div>
      <div className="flex items-center" style={{ gap: 14 }}>
        <div className="bar" style={{ flex: 1 }} aria-hidden="true"><i style={{ width: `${(done.length / steps.length) * 100}%` }} /></div>
        <span className="small-t" style={{ fontWeight: 600 }} aria-live="polite">{t("h.stepsDone").replace("{a}", String(done.length)).replace("{b}", String(steps.length))}</span>
      </div>
      <ol className="plain col" lang={lang} style={{ gap: 8 }}>
        {steps.map((s, i) => {
          const on = done.includes(s);
          return (
            <li key={s}>
              <button type="button" className={`tile stepb w-full flex items-center${on ? " isdone" : s === next ? " next" : ""}`} aria-pressed={on} onClick={() => setDone((d) => (d.includes(s) ? d.filter((x) => x !== s) : [...d, s]))}>
                <span className={`numdot${on ? " ok" : s === next ? " now" : ""}`}>{on ? <Check size={18} className="tick" aria-hidden="true" /> : i + 1}</span>
                <span className="min-w-0">{say(s)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="flex items-center" style={{ gap: "10px 14px", flexWrap: "wrap", minHeight: 52, marginTop: "auto" }}>
        {all ? (
          <>
            <p className="okbox in" role="status" style={{ flex: "1 1 220px" }}><Check size={22} className="tick" aria-hidden="true" />{t("ui.home.running")}</p>
            <button type="button" className="chip" onClick={() => setDone([])}><RotateCcw size={18} aria-hidden="true" />{t("h.again")}</button>
          </>
        ) : (
          <p className="m0 mute flex items-center small-t" style={{ gap: 10 }}><BookOpen size={20} style={{ flex: "none" }} aria-hidden="true" />{t("h.sample")}</p>
        )}
      </div>
    </div>
  );
}

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "CNY"];
const HOME_CURRENCY: Partial<Record<SupportedLanguage, string>> = { de: "EUR", es: "EUR", fr: "EUR", zh: "CNY", ja: "JPY" };

/** Yearly cost of stops from the visitor's own numbers. Nothing is stored or sent. */
export function StopCost() {
  const { t, language } = useLanguage();
  const [stops, setStops] = useState(4);
  const [hours, setHours] = useState(3);
  const [cost, setCost] = useState("10000");
  const [cur, setCur] = useState("");
  const [cut, setCut] = useState(30);
  const currency = cur || HOME_CURRENCY[language] || "INR";
  const locale = language === "en" && currency === "INR" ? "en-IN" : language;
  const num = (n: number) => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(n);
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  const each = Math.min(Number(cost) || 0, 99999999);
  const year = stops * hours * 12;
  const kept = stops * Math.min(cut / 60, hours) * 12;

  return (
    <div className="two">
      <div className="card col" style={{ gap: 24 }}>
        <Slide id="c-stops" label={t("h.cStops")} value={stops} show={num(stops)} min={1} max={30} step={1} onChange={setStops} />
        <Slide id="c-hours" label={t("h.cHours")} value={hours} show={num(hours)} min={0.5} max={12} step={0.5} onChange={setHours} />
        <div className="costrow">
          <div>
            <label className="lbl" htmlFor="c-cost">{t("h.cCost")}</label>
            <input id="c-cost" className="inp" inputMode="numeric" maxLength={8} value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, ""))} />
          </div>
          <div>
            <label className="lbl" htmlFor="c-cur">{t("h.cCur")}</label>
            <select id="c-cur" className="inp" value={currency} onChange={(e) => setCur(e.target.value)}>
              {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div role="group" aria-label={t("h.cIf")}>
          <span className="lbl">{t("h.cIf")}</span>
          <div className="seg" style={{ "--n": 3, "--i": [15, 30, 60].indexOf(cut) } as CSSProperties}>
            {[15, 30, 60].map((m) => (
              <button key={m} type="button" className={`chip${m === cut ? " on" : ""}`} aria-pressed={m === cut} onClick={() => setCut(m)}>{t("h.cMin").replace("{n}", num(m))}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="col" style={{ gap: 16 }}>
        <div className="card col sum" style={{ background: "var(--inkcard)", color: "#fff" }}>
          <b>{t("h.cPay")}</b>
          <output htmlFor="c-stops c-hours c-cost" className="big">{money(year * each)}</output>
          <span>{t("h.cTime").replace("{n}", num(year))}</span>
        </div>
        <div className="card col sum">
          <b>{t("h.cSave")}</b>
          <output htmlFor="c-stops c-hours c-cost" className="big">{money(kept * each)}</output>
          <div className="bar" aria-hidden="true"><i style={{ width: `${(kept / year) * 100}%` }} /></div>
        </div>
        <p className="m0 mute small-t">{t("h.cNote")}</p>
      </div>
    </div>
  );
}

function Slide({ id, label, value, show, min, max, step, onChange }: { id: string; label: string; value: number; show: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <div>
      <div className="flex items-baseline justify-between" style={{ gap: 12 }}>
        <label className="lbl m0" htmlFor={id}>{label}</label>
        <b style={{ fontSize: 26, lineHeight: 1.1, fontWeight: 600, letterSpacing: "-.04em" }}>{show}</b>
      </div>
      <input id={id} type="range" className="slide" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
