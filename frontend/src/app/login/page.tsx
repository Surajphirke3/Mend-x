"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircleAlert, Eye, EyeOff } from "lucide-react";
import Logo from "@/components/brand/Logo";
import LanguageSelector from "@/components/common/LanguageSelector";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

/** Demo accounts created by backend/scripts/seed.py. */
const DEMO = {
  tech: { email: "tech@mechmind.io", password: "Tech123!" },
  admin: { email: "admin@mechmind.io", password: "Admin123!" },
};

export default function LoginPage() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState(DEMO.tech.email);
  const [password, setPassword] = useState(DEMO.tech.password);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const use = (who: keyof typeof DEMO) => {
    setEmail(DEMO[who].email);
    setPassword(DEMO[who].password);
    setError("");
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if ((params.get("role") || params.get("mode")) === "admin") use("admin");
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await login(email, password);
      // Carry over a question typed on the home page.
      const prompt = new URLSearchParams(window.location.search).get("prompt");
      router.push(prompt ? `/dashboard?prompt=${encodeURIComponent(prompt)}` : "/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t("ui.p.login.fail"));
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] min-h-dvh">
      <div className="mx-deep flex flex-col justify-between gap-10" style={{ padding: "clamp(18px, 4vw, 56px)" }}>
        <Link href="/" className="mx-logo self-start" aria-label="MEND-X">
          <Logo accent="var(--mx-signal)" />
        </Link>
        <p className="mx-display mx-hide-phone" style={{ fontSize: "clamp(30px, 3.7vw, 56px)", lineHeight: 1.08 }}>
          {t("ui.p.login.techH1")} {t("ui.p.login.techH2")}
        </p>
        <p className="m-0 mx-hide-phone" style={{ color: "var(--mx-on-deep-2)", maxWidth: "30em" }}>
          {t("ui.p.login.techLead")}
        </p>
      </div>

      <main className="flex flex-col" style={{ padding: "clamp(18px, 4vw, 56px)" }}>
        <div className="self-end">
          <LanguageSelector />
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full m-auto" style={{ maxWidth: 440, paddingBlock: 32 }}>
          <h1 className="mx-h2">{t("ui.signIn")}</h1>
          <div className="mx-field">
            <label htmlFor="email">{t("ui.p.login.techEmail")}</label>
            <input id="email" type="email" className="mx-input" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </div>
          <div className="mx-field">
            <label htmlFor="password">{t("ui.p.login.password")}</label>
            <div className="relative">
              <input id="password" type={showPass ? "text" : "password"} className="mx-input" style={{ paddingRight: 56 }} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              <button type="button" className="mx-icon-btn absolute" style={{ right: 3, top: 3, border: 0, background: "none" }} onClick={() => setShowPass((v) => !v)} aria-label={showPass ? t("ui.p.login.hidePass") : t("ui.p.login.showPass")}>
                {showPass ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>
          {error && (
            <div className="mx-note stop" role="alert">
              <CircleAlert />
              <span>{error}</span>
            </div>
          )}
          <button type="submit" disabled={isLoading} className="mx-btn mx-btn-primary mx-btn-big">
            {isLoading ? t("ui.p.login.signingIn") : t("ui.signIn")}
          </button>
          <div className="fx-examples" style={{ borderTop: "1px solid var(--border)", paddingTop: 20 }}>
            <span className="mx-muted">{t("ui.p.login.demo")}</span>
            <button type="button" className="fx-chip" aria-pressed={email === DEMO.tech.email} onClick={() => use("tech")}>
              {t("ui.p.login.demoTech")}
            </button>
            <button type="button" className="fx-chip" aria-pressed={email === DEMO.admin.email} onClick={() => use("admin")}>
              {t("ui.p.login.demoAdmin")}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
