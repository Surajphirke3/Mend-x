"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import SignInFrame, { ModePicker, PasswordField, type LoginMode } from "@/components/common/SignInFrame";
import Spinner from "@/components/ui/Spinner";
import { ServerError, signUp } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/context";

const WHY: Record<number, string> = { 409: "h.suTaken", 429: "h.suMany", 422: "h.suFail" };

export default function SignUpPage() {
  const { t } = useLanguage();
  const [mode, setMode] = useState<LoginMode>("technician");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("role") === "admin") setMode("admin");
  }, []);

  const missing = !name.trim() ? "h.suTypeName" : !/.@.+\../.test(email) ? "h.typeEmail" : password.length < 8 ? "h.suShort" : "";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (missing) {
      setError(missing);
      return;
    }
    setError("");
    setBusy(true);
    try {
      await signUp({ full_name: name.trim(), email: email.trim(), password, role: mode });
      setPassword("");
      setSent(true);
    } catch (err) {
      setError((err instanceof ServerError && WHY[err.status]) || "ui.p.status.fail");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SignInFrame mode={mode} title={t(sent ? "h.suDoneH" : "h.suTitle")} ready={sent} onSubmit={submit}>
      {sent ? (
        <div className="col in" style={{ gap: 16 }} role="status">
          <p className="okbox" style={{ alignItems: "flex-start" }}><Check size={22} style={{ flex: "none" }} className="tick" aria-hidden="true" />{t("h.suDoneP")}</p>
          <p className="m0" style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{email.trim().toLowerCase()}</p>
          <Link href="/login" className="btn">{t("ui.signIn")} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" /></Link>
        </div>
      ) : (
        <>
          <ModePicker mode={mode} onChange={setMode} />
          <p className="mute m0">{t(mode === "admin" ? "h.suAdmin" : "h.suTech")}</p>
          <div>
            <label className="lbl" htmlFor="su-name">{t("h.suName")}</label>
            <input id="su-name" className="inp" autoComplete="name" autoCapitalize="words" maxLength={255} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="lbl" htmlFor="su-email">{t("ui.p.login.techEmail")}</label>
            <input id="su-email" className="inp" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" placeholder="name@factory.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <PasswordField id="su-password" value={password} onChange={setPassword} autoComplete="new-password" hint={t("h.suPass")} />
          {error && <p className="err in" role="alert">{t(error)}</p>}
          <button type="submit" className="btn" disabled={busy}>
            {busy && <Spinner size="sm" />}
            {t(busy ? "h.suBusy" : "h.suTitle")}
            {!busy && <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />}
          </button>
          <p className="m0 row" style={{ gap: "0 10px" }}>
            <span className="mute">{t("h.suHave")}</span>
            <Link href={`/login${mode === "admin" ? "?role=admin" : ""}`} className="linkb" style={{ lineHeight: "44px" }}>{t("ui.signIn")}</Link>
          </p>
        </>
      )}
    </SignInFrame>
  );
}
