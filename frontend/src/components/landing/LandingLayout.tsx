"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUp, Download, LogOut } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const NAV = [
  { href: "/problem", label: "ui.nav.problem" },
  { href: "/models/apex", label: "ui.nav.apex" },
  { href: "/workflow", label: "ui.nav.how" },
  { href: "/architecture", label: "ui.nav.architecture" },
  { href: "/help", label: "ui.nav.help" },
];

/**
 * Shell for the public pages: sticky header, footer, and on phones a pinned
 * "Fix a machine" bar plus the offline-app download sheet.
 */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(pathname === "/");
  const fixHref = user ? "/dashboard" : "/login";
  const logo = theme === "light" ? "/brand-icon-light.png" : "/brand-icon-dark.png";

  return (
    <div className="min-h-screen w-full bg-[var(--bg-base)] text-[var(--text-primary)] mx-has-mbar">
      <header className="mx-header">
        <div className="mx-wrap mx-header-in">
          <Link href="/" className="mx-logo" aria-label="Mend-x home">
            <Image src={logo} alt="" width={28} height={28} priority />
            <span>Mend-x</span>
          </Link>

          <nav className="mx-nav" aria-label="Main">
            {NAV.map((l) => (
              <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? "on" : ""}>
                {t(l.label)}
              </Link>
            ))}
          </nav>

          <div className="mx-actions">
            <span className="mx-hide-phone">
              <LanguageSelector variant="header-pill" />
            </span>
            <ThemeToggle />
            {user ? (
              <button type="button" onClick={logout} className="mx-btn mx-btn-quiet" title={t("ui.signOut")}>
                <LogOut className="w-4 h-4" />
                <span className="mx-hide-phone">{t("ui.signOut")}</span>
              </button>
            ) : (
              <Link href="/login" className="mx-btn mx-btn-quiet">
                {t("ui.signIn")}
              </Link>
            )}
            <Link href={fixHref} className="mx-btn mx-btn-secondary mx-hide-phone">
              {t("ui.fix")}
            </Link>
          </div>
        </div>
      </header>

      {children}

      <footer className="mx-foot">
        <div className="mx-wrap" style={{ padding: "56px 20px 24px", display: "flex", flexDirection: "column", gap: 48 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 48, justifyContent: "space-between" }}>
            <div style={{ flex: "1 1 260px", maxWidth: 340, display: "flex", flexDirection: "column", gap: 16 }}>
              <Link href="/" className="mx-logo mx-foot-logo">
                <Image src={logo} alt="" width={28} height={28} />
                Mend-x
              </Link>
              <p className="m-0 text-[15px] leading-6 text-[var(--text-secondary)]">
                {t("ui.foot.tagline")}
              </p>
              <span className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <span className="mx-live" aria-hidden="true" />
                {t("ui.foot.running")}
              </span>
            </div>
            <div style={{ flex: "2 1 420px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 32 }}>
              <nav aria-label="Product" className="flex flex-col gap-3">
                <h3>{t("ui.foot.product")}</h3>
                <Link href={fixHref}>{t("ui.foot.console")}</Link>
                <Link href="/models/apex">{t("ui.foot.apexModel")}</Link>
                <Link href="/workflow">{t("ui.nav.how")}</Link>
                {app.offer && (
                  <button type="button" className="mx-flink" onClick={app.show}>
                    {t("ui.getApp")}
                  </button>
                )}
              </nav>
              <nav aria-label="Support" className="flex flex-col gap-3">
                <h3>{t("ui.foot.support")}</h3>
                <Link href="/help">{t("ui.nav.help")}</Link>
                <Link href="/upload">{t("ui.foot.upload")}</Link>
                <Link href="/status">{t("ui.foot.status")}</Link>
                <Link href="/inspector">{t("ui.foot.inspector")}</Link>
              </nav>
              <nav aria-label="Company" className="flex flex-col gap-3">
                <h3>{t("ui.foot.company")}</h3>
                <Link href="/architecture">{t("ui.nav.architecture")}</Link>
                <Link href="/problem">{t("ui.foot.why")}</Link>
              </nav>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 20,
              borderTop: "1px solid var(--border)",
            }}
          >
            <span className="text-sm text-[var(--text-muted)]">© {new Date().getFullYear()} Mend-x</span>
            <span className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]">
              <Image
                src={theme === "light" ? "/dimensity_labs_light.png" : "/dimensity_labs_dark.png"}
                alt=""
                width={20}
                height={20}
              />
              {t("ui.foot.built")}
            </span>
            <button
              type="button"
              className="mx-btn mx-btn-secondary"
              style={{ minHeight: 40, fontSize: 14 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              {t("ui.foot.top")} <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Phones: always-visible actions */}
      <div className="mx-mbar">
        {app.offer && (
          <button type="button" className="mx-appbtn" onClick={app.show} aria-label={t("ui.getApp")}>
            <Download className="w-5 h-5" />
            <span>{t("ui.app")}</span>
          </button>
        )}
        <Link href={fixHref} className="mx-btn mx-btn-primary">
          {t("ui.fix")} <ArrowRight className="w-5 h-5 mx-arrow" />
        </Link>
      </div>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
