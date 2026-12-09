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

const NAV = [
  { href: "/problem", label: "Problem" },
  { href: "/models/apex", label: "Apex" },
  { href: "/workflow", label: "How it works" },
  { href: "/architecture", label: "Architecture" },
  { href: "/help", label: "Help" },
];

/**
 * Shell for the public pages: sticky header, footer, and on phones a pinned
 * "Fix a machine" bar plus the offline-app download sheet.
 */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { user, logout } = useAuth();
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
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="mx-actions">
            <span className="mx-hide-phone">
              <LanguageSelector variant="header-pill" />
            </span>
            <ThemeToggle />
            {user ? (
              <button type="button" onClick={logout} className="mx-btn mx-btn-quiet" title="Sign out">
                <LogOut className="w-4 h-4" />
                <span className="mx-hide-phone">Sign out</span>
              </button>
            ) : (
              <Link href="/login" className="mx-btn mx-btn-quiet">
                Sign in
              </Link>
            )}
            <Link href={fixHref} className="mx-btn mx-btn-secondary mx-hide-phone">
              Fix a machine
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
                Simple repair steps for the factory floor, straight from the manual.
              </p>
              <span className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <span className="mx-live" aria-hidden="true" />
                All systems running
              </span>
            </div>
            <div style={{ flex: "2 1 420px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 32 }}>
              <nav aria-label="Product" className="flex flex-col gap-3">
                <h3>Product</h3>
                <Link href={fixHref}>Console</Link>
                <Link href="/models/apex">Apex model</Link>
                <Link href="/workflow">How it works</Link>
                <button type="button" className="mx-flink" onClick={app.show}>
                  Get the app
                </button>
              </nav>
              <nav aria-label="Support" className="flex flex-col gap-3">
                <h3>Support</h3>
                <Link href="/help">Help</Link>
                <Link href="/upload">Upload manuals</Link>
                <Link href="/status">System status</Link>
                <Link href="/inspector">Inspector</Link>
              </nav>
              <nav aria-label="Company" className="flex flex-col gap-3">
                <h3>Company</h3>
                <Link href="/architecture">Architecture</Link>
                <Link href="/problem">Why Mend-x</Link>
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
              Built by Dimensity Labs, Mumbai
            </span>
            <button
              type="button"
              className="mx-btn mx-btn-secondary"
              style={{ minHeight: 40, fontSize: 14 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Back to top <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Phones: always-visible actions */}
      <div className="mx-mbar">
        <button type="button" className="mx-appbtn" onClick={app.show} aria-label="Get the offline app">
          <Download className="w-5 h-5" />
          <span>App</span>
        </button>
        <Link href={fixHref} className="mx-btn mx-btn-primary">
          Fix a machine <ArrowRight className="w-5 h-5 mx-arrow" />
        </Link>
      </div>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
