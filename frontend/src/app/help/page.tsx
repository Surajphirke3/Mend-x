"use client";

import { useState } from "react";
import { Camera, ChevronDown, CircleHelp, Globe, Lock } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Facts, Sec, Head } from "@/components/landing/parts";
import Glyphs from "@/components/landing/Glyphs";
import { useLanguage } from "@/lib/i18n/context";

const CODES = ["E-04 / 104", "AL-24", "F30002", "HYD-LOW-01", "AXIS-LAG-08", "EMERG-STOP-00"];
const KEYS: [string, string][] = [["ui.p.help.keySend", "Enter"], ["ui.p.help.keyLine", "Shift + Enter"], ["ui.p.help.keyClose", "Esc"]];

export default function HelpPage() {
  const { t } = useLanguage();
  const [q, setQ] = useState("");
  const rows = CODES.map((code, i) => {
    const k = `ui.p.help.a${i + 1}`;
    return { code, part: t(`${k}s`), title: t(`${k}t`), why: t(`${k}c`), act: t(`${k}a`) };
  }).filter((r) => `${r.code} ${r.part} ${r.title} ${r.why}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <LandingLayout>
      <section className="hero">
        <Glyphs />
        <div className="wrap col" style={{ gap: 14 }}>
          <div className="hero-top" style={{ marginBottom: "clamp(20px, 3vw, 40px)" }}>
            <h1 className="h1 up">{t("ui.p.help.title")}</h1>
            <p className="lead up">{t("ui.p.help.lead")}</p>
          </div>
          <div className="card honey flex items-start" style={{ gap: 16, color: "var(--ink)" }}>
            <span className="ic" style={{ color: "var(--honey-i)", background: "var(--card)" }}><Lock aria-hidden="true" /></span>
            <div className="min-w-0">
              <h2 className="h3">{t("ui.p.help.lotoH")}</h2>
              <p style={{ margin: "6px 0 0" }}>{t("ui.p.help.lotoText")}</p>
            </div>
          </div>
          <Facts items={[[CircleHelp, "sky", "ui.p.help.askH", "h.askTip"], [Camera, "sage", "ui.p.help.photoH", "h.photoTip"], [Globe, "coral", "ui.p.help.langH", "h.langTip"]]} />
        </div>
      </section>
      <Sec short>
        <Head title="ui.p.help.codesH" />
        <div>
          <label className="lbl" htmlFor="code-q">{t("ui.p.help.filter").replace(/(…|\.\.\.)$/, "")}</label>
          <input id="code-q" className="inp" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div>
          {rows.map((r) => (
            <details key={r.code} className="qa">
              <summary>
                <span>
                  <span className="mute" style={{ display: "block", fontSize: 15, fontWeight: 600 }}>{r.code} · {r.part}</span>
                  {r.title}
                </span>
                <ChevronDown size={22} strokeWidth={1.8} aria-hidden="true" />
              </summary>
              <p style={{ marginBottom: 10 }}><b>{t("ui.p.help.colCause")}:</b> {r.why}</p>
              <p><b>{t("ui.p.help.colAction")}:</b> {r.act}</p>
            </details>
          ))}
          {rows.length === 0 && <p className="mute m0">{t("ui.p.search.none")}</p>}
        </div>
        <div className="hidden md:block">
          <h2 className="h3">{t("ui.p.help.keysH")}</h2>
          <ul className="list" style={{ marginTop: 12 }}>
            {KEYS.map(([k, key]) => (
              <li key={k}>
                <span className="flex-1">{t(k)}</span>
                <kbd className="tag" style={{ fontFamily: "var(--font-mono)" }}>{key}</kbd>
              </li>
            ))}
          </ul>
        </div>
      </Sec>
    </LandingLayout>
  );
}
