"use client";

import { useState, type FormEvent } from "react";
import { BookOpen, Cable, Camera, Check, CircleMinus, Droplets, ListChecks, Lock, MessageSquareText, Move, OctagonX, RotateCcw, Search, Thermometer, TriangleAlert, Zap, type LucideIcon } from "lucide-react";
import ReadAloud from "@/components/common/ReadAloud";
import { AskArt } from "@/components/landing/HomeArt";
import { Go, useFixHref, type Tint } from "@/components/landing/parts";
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

export function CodeForm({ id, onFind }: { id: string; onFind: (q: string) => void }) {
  const { t } = useLanguage();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onFind(q.trim() || EXAMPLE);
  };
  return (
    <form className="lookform" onSubmit={submit} role="search">
      <input id={id} aria-label={t("h.lkIn")} className="inp" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`${t("h.alarm")} ${EXAMPLE}`} autoCapitalize="characters" autoCorrect="off" spellCheck={false} enterKeyHint="search" maxLength={60} />
      <button type="submit" className="btn btn2"><Search size={20} aria-hidden="true" />{t("h.lkGo")}</button>
    </form>
  );
}

export function CodeFinder({ q, setQ }: { q: string; setQ: (q: string) => void }) {
  const { t } = useLanguage();
  const fix = useFixHref();
  const rows = CODES.map(([code, Icon, tint], i) => ({ code, Icon, tint, k: `ui.p.help.a${i + 1}` }));
  // "Alarm 104", "error 104" and "104" all mean the same
  const typed = plain(q);
  const word = [plain(t("h.alarm")), "alarm", "error", "fault", "code"].find((w) => typed.length > w.length && typed.startsWith(w) && /\d/.test(typed));
  const want = word ? typed.slice(word.length) : typed;
  // The code first, then the words
  const hit = rows.find((r) => r.code.split("/").some((c) => plain(c) === want))
    ?? (want.length > 1 ? rows.find((r) => plain(`${r.code} ${t(`${r.k}s`)} ${t(`${r.k}t`)}`).includes(want)) : undefined);

  return (
    <div className="two find">
      <div className="col" style={{ gap: 18 }}>
        <div>
          <label className="lbl" htmlFor="code-find">{t("h.lkIn")}</label>
          <input id="code-find" className="inp" value={q} onChange={(e) => setQ(e.target.value)} autoCapitalize="characters" autoCorrect="off" spellCheck={false} maxLength={60} />
        </div>
        <div className="codes">
          {rows.map((r) => (
            <button key={r.code} type="button" className={`tile${r === hit ? " glass" : ""}`} aria-pressed={r === hit} onClick={() => setQ(r.code)}>
              <span className={`ic ic-s ${r.tint}`}><r.Icon aria-hidden="true" /></span>
              <span className="min-w-0">
                {r.code}
                <small>{t(`${r.k}s`)}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="card col" style={{ gap: 18 }} aria-live="polite">
        {hit ? (
          <div key={hit.code} className="col in" style={{ gap: 18, flex: 1 }}>
            <div>
              <span className="tag wait">{hit.code}</span>
              <h3 className="h3" style={{ fontSize: 26, marginTop: 12 }}>{t(`${hit.k}t`)}</h3>
            </div>
            <div>
              <b>{t("ui.p.help.colCause")}</b>
              <p style={{ margin: "4px 0 0" }}>{t(`${hit.k}c`)}</p>
            </div>
            <div className="sky" style={{ borderRadius: 18, padding: "16px 18px", color: "var(--ink)" }}>
              <b>{t("ui.p.help.colAction")}</b>
              <p style={{ margin: "4px 0 0" }}>{t(`${hit.k}a`)}</p>
            </div>
            <p className="note"><Lock size={22} style={{ flex: "none" }} aria-hidden="true" />{t("h.lockFirst")}</p>
          </div>
        ) : (
          <div className="col in" style={{ gap: 14, flex: 1, justifyContent: "center" }}>
            <span className="ic coral"><CircleMinus aria-hidden="true" /></span>
            <h3 className="h3" style={{ fontSize: 24 }}>{t("h.lkNone")}</h3>
            <p className="m0">{t("h.lkNoneP")}</p>
          </div>
        )}
        <p className="m0 mute flex items-start small-t" style={{ gap: 10 }}><TriangleAlert size={20} style={{ flex: "none", marginTop: 2 }} aria-hidden="true" />{t("h.lkWarn")}</p>
        <div className="cta"><Go href={fix} k="h.lkAsk" /></div>
      </div>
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
    <>
      <div className="tiles3">
        {SAMPLES.map(({ icon: Icon, tab }, i) => (
          <button key={tab} type="button" className={`chip${i === k ? " on" : ""}`} aria-pressed={i === k} style={{ minHeight: 56, padding: "6px 8px" }} onClick={() => setK(i)}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
            {t(tab)}
          </button>
        ))}
      </div>
      <div key={k} className="split samp in" style={{ gap: 14, alignItems: "stretch" }}>
        <div className="card col" style={{ gap: 10, background: "var(--g-ask)" }}>
          <b style={{ fontSize: 16, fontWeight: 600 }}>{t("h.youAsk")}</b>
          <p className="m0" style={{ fontSize: 22, lineHeight: 1.3, fontWeight: 700 }}>{t(SAMPLES[k].keys[0])}</p>
          <AskArt kind={k} />
          <label className="lbl" htmlFor="try-lang" style={{ margin: "14px 0 0" }}>{t("h.showIn")}</label>
          <select id="try-lang" className="inp" value={lang} onChange={(e) => setPicked(e.target.value as SupportedLanguage)}>
            {languages.map((l) => <option key={l.code} value={l.code}>{l.nativeName}</option>)}
          </select>
        </div>
        <Steps keys={SAMPLES[k].keys.slice(1)} lang={lang} />
      </div>
    </>
  );
}

function Steps({ keys: [title, ...steps], lang }: { keys: string[]; lang: SupportedLanguage }) {
  const { t } = useLanguage();
  const [done, setDone] = useState<string[]>([]);
  const say = (k: string) => UI_STRINGS[k]?.[lang] ?? t(k);
  const all = done.length === steps.length;
  const next = steps.find((s) => !done.includes(s));
  return (
    <div className="card col" style={{ gap: 14, flexGrow: 2 }}>
      <div className="flex items-start justify-between" style={{ gap: 12, flexWrap: "wrap" }}>
        <h3 className="h3" lang={lang} style={{ fontSize: 24 }}>{say(title)}</h3>
        <ReadAloud lang={lang} lines={[title, ...steps].map(say)} />
      </div>
      <div className="flex items-center" style={{ gap: 14 }}>
        <div className="bar" style={{ flex: 1 }} aria-hidden="true"><i style={{ width: `${(done.length / steps.length) * 100}%` }} /></div>
        <span className="small-t" style={{ fontWeight: 600 }} aria-live="polite">{t("h.stepsDone").replace("{a}", String(done.length)).replace("{b}", String(steps.length))}</span>
      </div>
      <ol className="plain col fixes" lang={lang} style={{ gap: 10 }}>
        {steps.map((s, i) => {
          const on = done.includes(s);
          return (
            <li key={s}>
              <button type="button" className={`tile stepb w-full flex items-center${s === next ? " next" : ""}`} style={on ? { background: "var(--done-bg)", color: "var(--done-i)" } : undefined} aria-pressed={on} onClick={() => setDone((d) => (d.includes(s) ? d.filter((x) => x !== s) : [...d, s]))}>
                <span className={`numdot${on ? " ok" : s === next ? " now" : ""}`}>{on ? <Check size={18} className="tick" aria-hidden="true" /> : i + 1}</span>
                <span className="min-w-0">{say(s)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="flex items-center" style={{ gap: "10px 14px", flexWrap: "wrap", minHeight: 52 }}>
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
    <div className="two cost">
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
          <div className="tiles3" style={{ gap: 8 }}>
            {[15, 30, 60].map((m) => (
              <button key={m} type="button" className={`chip${m === cut ? " on" : ""}`} style={{ padding: "6px 4px" }} aria-pressed={m === cut} onClick={() => setCut(m)}>{t("h.cMin").replace("{n}", num(m))}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="col" style={{ gap: 16 }}>
        <div className="card coral col sum" style={{ color: "var(--ink)" }}>
          <b>{t("h.cPay")}</b>
          <output htmlFor="c-stops c-hours c-cost" className="big">{money(year * each)}</output>
          <span>{t("h.cTime").replace("{n}", num(year))}</span>
        </div>
        <div className="card sage col sum" style={{ color: "var(--ink)" }}>
          <b>{t("h.cSave")}</b>
          <output htmlFor="c-stops c-hours c-cost" className="big" style={{ color: "var(--done-i)" }}>{money(kept * each)}</output>
          <div className="bar" aria-hidden="true" style={{ background: "var(--card)" }}><i style={{ width: `${(kept / year) * 100}%` }} /></div>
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
        <b style={{ fontSize: 24, lineHeight: 1.1, color: "var(--navy)" }}>{show}</b>
      </div>
      <input id={id} type="range" className="slide" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}
