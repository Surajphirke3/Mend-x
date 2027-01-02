"use client";

import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import MachineArt from "@/components/common/MachineArt";
import { useLanguage } from "@/lib/i18n/context";

export type LoginMode = "technician" | "admin";

const SIDE = {
  technician: { big: "h.lgTech", list: ["ui.home.flow1", "h.lgT2", "h.lgT3"] },
  admin: { big: "h.lgAdmin", list: ["h.lgA1", "h.lgA2", "h.lgA3"] },
};

/** The page around the sign-in and sign-up forms. */
export default function SignInFrame({ mode, title, ready, onSubmit, children }: { mode: LoginMode; title: string; ready: boolean; onSubmit: (e: FormEvent) => void; children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <LandingLayout>
      <section className="sec first" style={{ alignItems: "flex-start" }}>
        <div className="wrap login">
          <div className="login-side">
            <div className="art"><MachineArt fixed={ready} decorative /></div>
            <p className="h2" style={{ margin: "28px 0 20px", fontSize: "clamp(30px, 3vw, 42px)" }}>{t(SIDE[mode].big)}</p>
            <ul className="plain col" style={{ gap: 14 }}>
              {SIDE[mode].list.map((k) => (
                <li key={k} className="flex items-start gap-3" style={{ fontSize: 18 }}>
                  <Check size={22} style={{ flex: "none", color: "var(--done)", marginTop: 3 }} aria-hidden="true" />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>
          <form className="card col login-card" onSubmit={onSubmit} noValidate>
            <div className="flex items-center justify-between gap-3">
              <h1 className="pt min-w-0" style={{ fontSize: "clamp(28px, 8vw, 34px)" }}>{title}</h1>
              <span className="art login-mini"><MachineArt fixed={ready} decorative /></span>
            </div>
            {children}
          </form>
        </div>
      </section>
    </LandingLayout>
  );
}

export function ModePicker({ mode, onChange }: { mode: LoginMode; onChange: (m: LoginMode) => void }) {
  const { t } = useLanguage();
  return (
    <div className="seg" style={{ "--n": 2, "--i": mode === "admin" ? 1 : 0 } as CSSProperties}>
      {(["technician", "admin"] as const).map((m) => (
        <button key={m} type="button" className={`chip${m === mode ? " on" : ""}`} aria-pressed={m === mode} onClick={() => onChange(m)}>
          {t(m === "admin" ? "ui.p.login.tabAdmin" : "ui.p.login.tabTech")}
        </button>
      ))}
    </div>
  );
}

export function PasswordField({ id, value, onChange, autoComplete, hint }: { id: string; value: string; onChange: (v: string) => void; autoComplete: "current-password" | "new-password"; hint?: string }) {
  const { t } = useLanguage();
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="lbl" htmlFor={id}>{t("ui.p.login.password")}</label>
      <div style={{ position: "relative" }}>
        <input id={id} className="inp" style={{ paddingRight: 100 }} type={show ? "text" : "password"} autoComplete={autoComplete} maxLength={100} aria-describedby={hint ? `${id}-hint` : undefined} value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" className="chip" style={{ position: "absolute", right: 4, top: 4, padding: "0 12px", maxWidth: 92, fontSize: 15, background: "var(--num)", boxShadow: "none" }} aria-label={t(show ? "ui.p.login.hidePass" : "ui.p.login.showPass")} onClick={() => setShow(!show)}>
          {t(show ? "h.hide" : "h.show")}
        </button>
      </div>
      {hint && <p id={`${id}-hint`} className="mute small-t" style={{ margin: "6px 0 0" }}>{hint}</p>}
    </div>
  );
}
