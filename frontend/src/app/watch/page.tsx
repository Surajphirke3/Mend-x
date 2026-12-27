"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Play } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { Band } from "@/components/landing/parts";
import { useLanguage } from "@/lib/i18n/context";

const ROWS = [["h.v1", "h.v1d"], ["h.v2", "h.v2d"], ["h.v3", "h.v3d"], ["h.p7", "h.v4d"]];

/** One sample fault played step by step. Nothing is sent to the server. */
export default function WatchPage() {
  const { t } = useLanguage();
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const play = () => {
    if (on) return;
    setN(0);
    setOn(true);
    const step = (i: number) => {
      timer.current = setTimeout(() => {
        setN(i);
        if (i < ROWS.length) step(i + 1);
        else setOn(false);
      }, 800);
    };
    step(1);
  };

  return (
    <LandingLayout>
      <section className="sec first" style={{ alignItems: "flex-start" }}>
        <div className="wrap" style={{ gap: 20, maxWidth: 760 }}>
          <h1 className="h1">{t("h.watchH")}</h1>
          <p className="lead">{t("h.watchP")}</p>
          <button type="button" className="btn" style={{ alignSelf: "flex-start" }} onClick={play} disabled={on}>
            <Play aria-hidden="true" />
            {t(on ? "h.working" : n === ROWS.length ? "h.again" : "h.start")}
          </button>
          <ol className="plain col" style={{ gap: 10 }}>
            {ROWS.map(([a, b], i) => {
              const done = i < n;
              const now = on && i === n;
              return (
                <li key={a} className={`tile flex items-start gap-4${now ? " sky" : ""}`} style={{ color: "var(--ink)" }}>
                  <span className={`numdot${done ? " ok" : now ? " now" : ""}`}>{done ? <Check size={18} className="tick" aria-hidden="true" /> : i + 1}</span>
                  <span>
                    {t(a)}
                    <span className="mute" style={{ display: "block", fontSize: 16, fontWeight: 400 }}>{t(b)}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <div aria-live="polite">
            {n === ROWS.length && (
              <div className="card col in" style={{ gap: 14 }}>
                <h2 className="h3" style={{ fontSize: 24 }}>{t("h.s1t")}</h2>
                <ol className="plain col" style={{ gap: 12 }}>
                  {[1, 2, 3].map((i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="numdot">{i}</span>
                      <span style={{ paddingTop: 2 }}>{t(`ui.home.step${i}`)}</span>
                    </li>
                  ))}
                </ol>
                <p className="mute small-t m0">{t("h.sample")}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <Band title="h.tryF" />
    </LandingLayout>
  );
}
