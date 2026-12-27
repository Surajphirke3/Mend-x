"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import ShrinkHeader from "@/components/common/ShrinkHeader";
import Logo from "@/components/common/Logo";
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

/** Shell for the public pages: header that shrinks and stays, and a short footer. */
export default function LandingLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(pathname === "/");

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
            <Link href={user ? "/dashboard" : "/login"} className="btn btn-s hb" style={{ padding: "0 16px" }}>
              {t(user ? "h.dashboard" : "ui.signIn")}
            </Link>
          </div>
        </div>
      </ShrinkHeader>

      <main>{children}</main>

      <footer className="foot">
        <div className="wrap">
          <span>© {new Date().getFullYear()} Mend-x</span>
          {[...NAV, ...MORE].map((l) => (
            <Link key={l.href} href={l.href}>
              {t(l.label)}
            </Link>
          ))}
          {app.offer && (
            <button type="button" onClick={app.show}>
              {t("ui.getApp")}
            </button>
          )}
          {user ? (
            <button type="button" onClick={logout}>
              {t("ui.signOut")}
            </button>
          ) : (
            <Link href="/login">{t("ui.signIn")}</Link>
          )}
          <span className="small-t" style={{ flexBasis: "100%", paddingTop: 8 }}>
            {t("ui.foot.built")}
          </span>
        </div>
      </footer>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
