"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, CircleHelp, Download, FileText, FileUp, Gauge, LogOut, Menu, Search, Settings, Users, Wrench, X } from "lucide-react";
import Logo, { LogoMark } from "@/components/brand/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import { applyTextSize, readTextSize } from "@/lib/text-size";

/** What a worker needs every day. These four are also the phone tabs. */
const DAILY = [
  { href: "/dashboard", label: "ui.fix", icon: Wrench },
  { href: "/documents", label: "ui.tab.manuals", icon: FileText },
  { href: "/search", label: "ui.tab.search", icon: Search },
  { href: "/help", label: "ui.nav.help", icon: CircleHelp },
];

/** What a manager or engineer needs now and then. Kept behind "More". */
const SETUP = [
  { href: "/upload", label: "ui.foot.upload", icon: FileUp },
  { href: "/admin", label: "nav.team", icon: Users, admin: true },
  { href: "/status", label: "ui.foot.status", icon: Gauge },
  { href: "/settings", label: "ui.tab.settings", icon: Settings },
];

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

/** App shell. Desktop: side menu. Phones and tablets: bottom tabs, one thumb tap each. */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const setup = SETUP.filter((n) => !n.admin || user?.role === "admin");
  const inSetup = setup.some((n) => isActive(pathname, n.href));

  useEffect(() => applyTextSize(readTextSize()), []);
  useEffect(() => setMoreOpen(false), [pathname]);
  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMoreOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [moreOpen]);

  const link = (n: { href: string; label: string; icon: React.ComponentType }) => {
    const on = isActive(pathname, n.href);
    return (
      <Link key={n.href} href={n.href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
        <n.icon />
        {t(n.label)}
      </Link>
    );
  };

  return (
    <div>
      <aside className="mx-side">
        <Link href="/dashboard" className="mx-logo" aria-label="MEND-X">
          <Logo accent="var(--mx-signal)" />
        </Link>
        <nav aria-label="Main">{DAILY.map(link)}</nav>
        <details open={inSetup || undefined} style={{ marginTop: 14 }}>
          <summary>
            <Menu />
            {t("nav.more")}
            <ChevronDown />
          </summary>
          <nav aria-label={t("nav.more")}>
            {setup.map(link)}
            {app.offer && (
              <button type="button" className="mx-side-btn" onClick={app.show}>
                <Download />
                {t("ui.getApp")}
              </button>
            )}
          </nav>
        </details>
        <div style={{ marginTop: "auto", paddingTop: 20 }}>
          <p className="m-0" style={{ padding: "0 12px 6px", lineHeight: 1.3, overflowWrap: "anywhere" }}>
            <b>{user?.full_name ?? t("ui.con.technician")}</b>
            <br />
            <span className="mx-small" style={{ color: "var(--mx-on-deep-2)" }}>{user?.email}</span>
          </p>
          <button type="button" className="mx-side-btn" onClick={logout}>
            <LogOut />
            {t("ui.signOut")}
          </button>
        </div>
      </aside>

      <div className="mx-app">
        <header className="mx-topbar">
          <Link href="/dashboard" className="mx-logo mx-touch-only" aria-label="MEND-X">
            <LogoMark />
          </Link>
          <div className="mx-actions">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-main">{children}</main>
      </div>

      <nav className="mx-tabbar" aria-label="Main">
        {DAILY.map((n) => {
          const on = isActive(pathname, n.href);
          return (
            <Link key={n.href} href={n.href} className={`mx-tab${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
              <n.icon />
              {n.href === "/dashboard" ? t("ui.tab.fix") : t(n.label)}
            </Link>
          );
        })}
        <button type="button" className={`mx-tab${inSetup ? " on" : ""}`} onClick={() => setMoreOpen(true)} aria-haspopup="dialog">
          <Menu />
          {t("nav.more")}
        </button>
      </nav>

      {moreOpen && (
        <div className="mx-veil" onClick={() => setMoreOpen(false)}>
          <div className="mx-sheet" role="dialog" aria-modal="true" aria-label={t("nav.more")} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-4">
              <b>{user?.full_name ?? t("ui.con.technician")}</b>
              <button type="button" className="mx-icon-btn" autoFocus onClick={() => setMoreOpen(false)} aria-label={t("nav.close")}>
                <X />
              </button>
            </div>
            <nav aria-label={t("nav.more")}>
              {setup.map(link)}
              {app.offer && (
                <button type="button" onClick={() => { setMoreOpen(false); app.show(); }}>
                  <Download />
                  {t("ui.getApp")}
                </button>
              )}
              <button type="button" onClick={logout}>
                <LogOut />
                {t("ui.signOut")}
              </button>
            </nav>
          </div>
        </div>
      )}

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
