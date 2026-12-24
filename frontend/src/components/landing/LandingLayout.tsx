"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download } from "lucide-react";
import Logo from "@/components/brand/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const NAV = [
  { href: "/workflow", label: "ui.nav.how" },
  { href: "/models/apex", label: "ui.nav.apex" },
  { href: "/help", label: "ui.nav.help" },
];

/** Shell for the public pages: header, footer, and one pinned action on phones. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(pathname === "/");
  const fixHref = user ? "/dashboard" : "/login";

  return (
    <div className="mx-has-mbar">
      <header className="mx-header">
        <div className="mx-wrap mx-header-in">
          <Link href="/" className="mx-logo" aria-label="MEND-X">
            <Logo />
          </Link>
          <nav className="mx-nav" aria-label="Main">
            {NAV.map((l) => (
              <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? "on" : ""} aria-current={pathname.startsWith(l.href) ? "page" : undefined}>
                {t(l.label)}
              </Link>
            ))}
          </nav>
          <div className="mx-actions">
            <LanguageSelector />
            <span className="mx-hide-phone">
              <ThemeToggle />
            </span>
            {user ? (
              <button type="button" onClick={logout} className="mx-btn mx-btn-quiet mx-hide-phone">
                {t("ui.signOut")}
              </button>
            ) : (
              <Link href="/login" className="mx-btn mx-btn-quiet mx-hide-phone">
                {t("ui.signIn")}
              </Link>
            )}
            <Link href={fixHref} className="mx-btn mx-btn-primary mx-hide-phone">
              {t("ui.fix")}
            </Link>
          </div>
        </div>
      </header>

      {children}

      <footer className="mx-foot">
        <div className="mx-wrap">
          <div className="mx-foot-grid">
            <div className="flex flex-col gap-3 items-start">
              <Link href="/" className="mx-logo">
                <Logo accent="var(--mx-signal)" />
              </Link>
              <p className="m-0" style={{ color: "var(--mx-on-deep-2)", maxWidth: "22em" }}>
                {t("ui.foot.tagline")}
              </p>
            </div>
            <nav aria-label={t("ui.foot.product")}>
              <h3>{t("ui.foot.product")}</h3>
              <Link href={fixHref}>{t("ui.fix")}</Link>
              <Link href="/workflow">{t("ui.nav.how")}</Link>
              <Link href="/problem">{t("ui.foot.why")}</Link>
              {app.offer && (
                <button type="button" onClick={app.show}>
                  {t("ui.getApp")}
                </button>
              )}
            </nav>
            <nav aria-label={t("ui.foot.support")}>
              <h3>{t("ui.foot.support")}</h3>
              <Link href="/help">{t("ui.nav.help")}</Link>
              <Link href="/upload">{t("ui.foot.upload")}</Link>
              <Link href="/status">{t("ui.foot.status")}</Link>
              {!user && <Link href="/login">{t("ui.signIn")}</Link>}
            </nav>
            <nav aria-label={t("nav.engineers")}>
              <h3>{t("nav.engineers")}</h3>
              <Link href="/models/apex">{t("ui.foot.apexModel")}</Link>
              <Link href="/architecture">{t("ui.nav.architecture")}</Link>
              <Link href="/inspector">{t("ui.foot.inspector")}</Link>
            </nav>
          </div>
          <p className="mx-small" style={{ margin: "44px 0 0", color: "var(--mx-on-deep-2)" }}>
            © {new Date().getFullYear()} Mend-x. {t("ui.foot.built")}
          </p>
        </div>
      </footer>

      <div className="mx-mbar">
        {app.offer && (
          <button type="button" className="mx-icon-btn" style={{ width: 54, height: 54 }} onClick={app.show} aria-label={t("ui.getApp")}>
            <Download />
          </button>
        )}
        <Link href={fixHref} className="mx-btn mx-btn-primary">
          {t("ui.fix")}
        </Link>
      </div>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
