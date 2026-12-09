"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  LogOut,
  Search,
  Sliders,
  UploadCloud,
  Zap,
} from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

interface NavItem {
  href: string;
  key: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  tab?: string;
}

const PRIMARY_NAV: NavItem[] = [
  { href: "/dashboard", key: "nav.diagnosticsChat", label: "Fix a machine", icon: Activity, tab: "ui.tab.fix" },
  { href: "/documents", key: "nav.technicalManuals", label: "Manuals", icon: FileText, tab: "ui.tab.manuals" },
  { href: "/upload", key: "nav.uploadEngine", label: "Upload manuals", icon: UploadCloud },
  { href: "/search", key: "nav.vectorSearch", label: "Search", icon: Search, tab: "ui.tab.search" },
  { href: "/status", key: "nav.infrastructureStatus", label: "System status", icon: Layers, tab: "ui.tab.status" },
  { href: "/settings", key: "nav.systemSettings", label: "Settings", icon: Sliders, tab: "ui.tab.settings" },
];

const REFERENCE_NAV: NavItem[] = [
  { href: "/models/apex", key: "nav.modelSpecs", label: "Apex model", icon: Cpu },
  { href: "/architecture", key: "nav.liveArchitecture", label: "Architecture", icon: Layers },
  { href: "/help", key: "nav.fieldHandbook", label: "Help", icon: HelpCircle },
  { href: "/inspector", key: "nav.judgeStudio", label: "Inspector", icon: Zap },
];

const isActive = (pathname: string, href: string) =>
  pathname === href || (href !== "/dashboard" && pathname.startsWith(href + "/"));

/**
 * Console shell. Desktop: a quiet side menu. Phones and tablets: a slim top bar
 * and app-style bottom tabs, so every screen is one thumb tap away.
 */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(false);
  const logo = theme === "light" ? "/brand-icon-light.png" : "/brand-icon-dark.png";

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const current = [...PRIMARY_NAV, ...REFERENCE_NAV].find((n) => isActive(pathname, n.href));
  const label = (n: NavItem) => t(n.key, n.label);

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)] flex">
      {/* Desktop side menu */}
      <aside className="mx-side" aria-label="Console menu">
        <Link href="/dashboard" className="mx-logo" style={{ padding: "0 12px 20px" }}>
          <Image src={logo} alt="" width={28} height={28} priority />
          <span>Mend-x</span>
          <span className="text-sm font-normal text-[var(--text-muted)]" style={{ marginLeft: "auto", fontFamily: "inherit" }}>
            {t("ui.con.console")}
          </span>
        </Link>

        <nav className="mx-side-nav" aria-label="Console">
          {PRIMARY_NAV.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(pathname, n.href) ? "on" : ""}>
              <n.icon className="w-[18px] h-[18px]" />
              {label(n)}
            </Link>
          ))}
        </nav>

        <p className="text-sm text-[var(--text-muted)]" style={{ margin: "24px 12px 8px" }}>
          {t("ui.con.reference")}
        </p>
        <nav className="mx-side-nav" aria-label="Reference">
          {REFERENCE_NAV.map((n) => (
            <Link key={n.href} href={n.href} className={isActive(pathname, n.href) ? "on" : ""}>
              <n.icon className="w-[18px] h-[18px]" />
              {label(n)}
            </Link>
          ))}
          <Link href="/">
            <ExternalLink className="w-[18px] h-[18px]" />
            {t("ui.con.back")}
          </Link>
        </nav>

        {app.offer && (
        <button
          type="button"
          onClick={app.show}
          className="mx-btn mx-btn-secondary"
          style={{ margin: "20px 4px 0", justifyContent: "flex-start", color: "var(--mx-brand)" }}
        >
          <Download className="w-[18px] h-[18px]" /> {t("ui.con.getApp")}
        </button>
        )}

        <div style={{ marginTop: "auto", padding: 12, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{ width: 32, height: 32, borderRadius: 10, background: "var(--mx-ok-bg)", color: "var(--mx-brand)", display: "grid", placeItems: "center", fontWeight: 600, fontSize: 14 }}
          >
            {(user?.full_name ?? user?.email ?? "T")[0].toUpperCase()}
          </span>
          <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
            <span className="text-sm font-semibold truncate">{user?.full_name ?? t("ui.con.technician")}</span>
            <span className="text-xs text-[var(--text-muted)] truncate">{user?.email ?? ""}</span>
          </span>
          <button type="button" onClick={handleLogout} className="mx-icon-btn" style={{ marginLeft: "auto", width: 36, height: 36 }} aria-label={t("ui.signOut")}>
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 lg:ml-[248px] pb-16 lg:pb-0">
        {/* Top bar */}
        <header
          className="sticky top-0 z-20 bg-[var(--bg-surface)] border-b border-[var(--border)] flex items-center gap-3"
          style={{ minHeight: 60, padding: "8px 20px" }}
        >
          <Link href="/dashboard" className="mx-logo lg:hidden" aria-label="Mend-x console">
            <Image src={logo} alt="" width={26} height={26} />
          </Link>
          <span className="text-sm text-[var(--text-muted)] hidden sm:inline">
            {t("ui.con.console")} / <b className="text-[var(--text-primary)]">{current ? label(current) : t("ui.con.workspace")}</b>
          </span>
          <div className="flex items-center gap-2" style={{ marginLeft: "auto" }}>
            <span className="hidden sm:inline">
              <LanguageSelector variant="header-pill" />
            </span>
            {app.offer && (
              <button type="button" className="mx-icon-btn mx-brandish lg:hidden" onClick={app.show} aria-label={t("ui.getApp")}>
                <Download className="w-[18px] h-[18px]" />
              </button>
            )}
            <ThemeToggle />
            <button type="button" className="mx-icon-btn lg:hidden" onClick={handleLogout} aria-label={t("ui.signOut")}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 pt-4 lg:pt-2 px-4 sm:px-8 pb-6">{children}</main>
      </div>

      {/* Phones and tablets: bottom tabs */}
      <nav className="mx-tabbar" aria-label="Console sections">
        {PRIMARY_NAV.filter((n) => n.tab).map((n) => {
          const on = isActive(pathname, n.href);
          return (
            <Link key={n.href} href={n.href} className={`mx-tab${on ? " on" : ""}`} aria-current={on ? "page" : undefined}>
              <i>
                <n.icon className="w-5 h-5" />
              </i>
              {t(n.tab ?? "")}
            </Link>
          );
        })}
      </nav>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
