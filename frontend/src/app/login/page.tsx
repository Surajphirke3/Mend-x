"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import SignInFrame, { ModePicker, PasswordField, type LoginMode } from "@/components/common/SignInFrame";
import Spinner from "@/components/ui/Spinner";
import { ServerError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

/** Demo sign-ins that come with the sample data. */
const SAMPLE: Record<LoginMode, [email: string, password: string]> = {
  technician: ["tech@mechmind.io", "Tech123!"],
  admin: ["admin@mechmind.io", "Admin123!"],
};

export default function LoginPage() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<LoginMode>("technician");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if ((q.get("role") || q.get("mode")) === "admin") setMode("admin");
  }, []);

  const ready = /.@./.test(email) && !!password;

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
      // Below 500 the server refused the sign-in; anything else means it could not be reached.
      const status = err instanceof ServerError ? err.status : 500;
      const refused = status === 403 ? (/waiting/i.test((err as Error).message) ? "h.waitMsg" : "h.offMsg") : "ui.p.login.fail";
      setError(t(status < 500 ? refused : "ui.p.status.fail"));
      setBusy(false);
    }
  };

  return (
    <SignInFrame mode={mode} title={t("ui.signIn")} ready={ready} onSubmit={submit}>
      <ModePicker
        mode={mode}
        onChange={(m) => {
          setMode(m);
          setError("");
        }}
      />
      <p className="mute m0">{t(mode === "admin" ? "ui.p.login.adminSub" : "ui.p.login.techSub")}</p>
      <div>
        <label className="lbl" htmlFor="login-email">{t("ui.p.login.techEmail")}</label>
        <input id="login-email" className="inp" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" placeholder="name@factory.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <PasswordField id="login-password" value={password} onChange={setPassword} autoComplete="current-password" />
      {error && <p className="err in" role="alert">{error}</p>}
      <button id="login-submit" type="submit" className="btn" disabled={busy}>
        {busy ? <Spinner size="sm" /> : null}
        {t(busy ? "ui.p.login.signingIn" : "ui.signIn")}
        {!busy && <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />}
      </button>
      <p className="m0 row" style={{ gap: "0 10px" }}>
        <span className="mute">{t("h.suAsk")}</span>
        <Link href={`/signup${mode === "admin" ? "?role=admin" : ""}`} className="linkb" style={{ lineHeight: "44px" }}>{t("h.suTitle")}</Link>
      </p>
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
    </SignInFrame>
  );
}
