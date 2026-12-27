"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import MachineArt from "@/components/common/MachineArt";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

type LoginMode = "technician" | "admin";

/** Demo sign-ins that come with the sample data. */
const SAMPLE: Record<LoginMode, [email: string, password: string]> = {
  technician: ["tech@mechmind.io", "Tech123!"],
  admin: ["admin@mechmind.io", "Admin123!"],
};
const COPY = {
  technician: { big: "h.lgTech", can: "ui.p.login.techSub", list: ["ui.home.flow1", "h.lgT2", "h.lgT3"] },
  admin: { big: "h.lgAdmin", can: "ui.p.login.adminSub", list: ["h.lgA1", "h.lgA2", "h.lgA3"] },
};

export default function LoginPage() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<LoginMode>("technician");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if ((q.get("role") || q.get("mode")) === "admin") setMode("admin");
  }, []);

  const ready = /.@./.test(email) && !!password;
  const copy = COPY[mode];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready) {
      setError(t(/.@./.test(email) ? "h.typePass" : "h.typeEmail"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      // The admin page sends anyone without the admin role to the dashboard.
      router.push(mode === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      // A network failure is a TypeError; anything else is the server refusing the sign-in.
      setError(t(err instanceof TypeError ? "ui.p.status.fail" : "ui.p.login.fail"));
      setBusy(false);
    }
  };

  return (
    <LandingLayout>
      <section className="sec first" style={{ alignItems: "flex-start" }}>
        <div className="wrap login">
          <div className="login-side">
            <div style={{ maxWidth: 440 }}><MachineArt fixed={ready} decorative /></div>
            <p className="h2 big" style={{ margin: "20px 0" }}>{t(copy.big)}</p>
            <ul className="plain col" style={{ gap: 14 }}>
              {copy.list.map((k) => (
                <li key={k} className="flex items-start gap-3" style={{ fontSize: 18 }}>
                  <Check size={22} style={{ flex: "none", color: "var(--done)", marginTop: 3 }} aria-hidden="true" />
                  {t(k)}
                </li>
              ))}
            </ul>
          </div>

          <form className="card col login-card" onSubmit={submit} noValidate>
            <div className="flex items-center justify-between gap-3">
              <h1 className="pt" style={{ fontSize: 34 }}>{t("ui.signIn")}</h1>
              <span className="login-mini"><MachineArt fixed={ready} decorative /></span>
            </div>
            <div className="tiles2" style={{ gap: 8 }}>
              {(["technician", "admin"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`chip${m === mode ? " on" : ""}`}
                  style={{ minHeight: 54, padding: "6px 8px" }}
                  aria-pressed={m === mode}
                  onClick={() => {
                    setMode(m);
                    setError("");
                  }}
                >
                  {t(m === "admin" ? "ui.p.login.tabAdmin" : "ui.p.login.tabTech")}
                </button>
              ))}
            </div>
            <p className="mute m0">{t(copy.can)}</p>
            <div>
              <label className="lbl" htmlFor="login-email">{t("ui.p.login.techEmail")}</label>
              <input id="login-email" className="inp" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" placeholder="name@factory.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="lbl" htmlFor="login-password">{t("ui.p.login.password")}</label>
              <div style={{ position: "relative" }}>
                <input id="login-password" className="inp" style={{ paddingRight: 100 }} type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" className="chip" style={{ position: "absolute", right: 4, top: 4, padding: "0 12px", maxWidth: 92, fontSize: 15, background: "var(--num)", boxShadow: "none" }} aria-label={t(show ? "ui.p.login.hidePass" : "ui.p.login.showPass")} onClick={() => setShow(!show)}>
                  {t(show ? "h.hide" : "h.show")}
                </button>
              </div>
            </div>
            {error && <p className="err in" role="alert">{error}</p>}
            <button id="login-submit" type="submit" className="btn" disabled={busy}>
              {busy ? <Spinner size="sm" /> : null}
              {t(busy ? "ui.p.login.signingIn" : "ui.signIn")}
              {!busy && <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="btn btn2"
              onClick={() => {
                setEmail(SAMPLE[mode][0]);
                setPassword(SAMPLE[mode][1]);
                setError("");
              }}
            >
              {t("h.fillSample")}
            </button>
            <p className="mute small-t m0">{t("h.sampleNote")}</p>
          </form>
        </div>
      </section>
    </LandingLayout>
  );
}
