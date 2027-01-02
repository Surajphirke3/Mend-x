"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import ShrinkHeader from "@/components/common/ShrinkHeader";
import Logo from "@/components/common/Logo";
import Wordmark from "@/components/landing/Wordmark";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const NAV = [
  { href: "/problem", label: "ui.foot.why" },
  { href: "/workflow", label: "ui.nav.how" },
  { href: "/models/apex", label: "ui.nav.apex" },
  { href: "/help", label: "ui.nav.help" },
];
const MORE = [
  { href: "/architecture", label: "h.inside" },
  { href: "/watch", label: "h.watch" },
];

/** Shell for the public pages: header that stays, and a closing card with the wordmark and links. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(pathname === "/");
  const menu = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menu.current?.close();

  return (
    <div className="min-h-screen">
      <ShrinkHeader>
        <div className="wrap flex items-center gap-2 sm:gap-4">
          <Logo href="/" />
          <nav className="topnav" aria-label="Mend-x">
            {NAV.map((l) => (
              <Link key={l.href} href={l.href} className={pathname.startsWith(l.href) ? "on" : ""} aria-current={pathname.startsWith(l.href) ? "page" : undefined}>
                {t(l.label)}
              </Link>
            ))}
          </nav>
          <div className="hact flex items-center gap-2">
            <span className="hidden sm:block">
              <ThemeToggle />
            </span>
            <LanguageSelector />
            <Link href={user ? "/dashboard" : "/login"} className="btn btn-s hb">
              {t(user ? "h.dashboard" : "ui.signIn")}
            </Link>
            <button type="button" className="icb menubtn" aria-label={t("h.more")} aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
              <Menu size={24} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        </div>
      </ShrinkHeader>

      <main>{children}</main>

      <dialog ref={menu} className="navsheet" aria-label={t("h.more")} onClick={(e) => e.target === e.currentTarget && closeMenu()}>
        <div className="flex items-center justify-between">
          <Logo href="/" />
          <button type="button" className="icb" onClick={closeMenu} aria-label={t("h.close")}>
            <X size={24} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Mend-x">
          {[...NAV, ...MORE].map((l) => (
            <Link key={l.href} href={l.href} onClick={closeMenu}>
              {t(l.label)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href={user ? "/fix" : "/login"} className="btn flex-1" onClick={closeMenu}>
            {t("ui.fix")}
          </Link>
          <ThemeToggle />
        </div>
      </dialog>

      <footer className="foot">
        <Wordmark />
        <div className="foot-cols">
          <div className="foot-brand">
            <Logo href="/" />
            <p className="mute" style={{ margin: "8px 0 0", maxWidth: "34ch" }}>{t("ui.foot.tagline")}</p>
          </div>
          <nav aria-label={t("ui.foot.product")}>
            <p>{t("ui.foot.product")}</p>
            {NAV.slice(0, 3).map((l) => (
              <Link key={l.href} href={l.href}>{t(l.label)}</Link>
            ))}
          </nav>
          <nav aria-label={t("h.more")}>
            <p>{t("h.more")}</p>
            {MORE.map((l) => (
              <Link key={l.href} href={l.href}>{t(l.label)}</Link>
            ))}
            {app.offer && <button type="button" onClick={app.show}>{t("ui.getApp")}</button>}
          </nav>
          <nav aria-label={t("ui.foot.support")}>
            <p>{t("ui.foot.support")}</p>
            <Link href="/help">{t("ui.nav.help")}</Link>
            {user ? <button type="button" onClick={logout}>{t("ui.signOut")}</button> : <Link href="/login">{t("ui.signIn")}</Link>}
          </nav>
        </div>
        <div className="credit">
          <span>© {new Date().getFullYear()} Mend-x</span>
          <span>{t("ui.foot.built")}</span>
        </div>
      </footer>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
