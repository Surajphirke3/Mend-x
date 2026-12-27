"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, BookOpen, Download, HelpCircle, Home, Lock, LogOut, Search, SlidersHorizontal, Upload, Wrench, type LucideIcon } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LanguageSelector from "@/components/common/LanguageSelector";
import MachinePicker from "@/components/common/MachinePicker";
import ShrinkHeader from "@/components/common/ShrinkHeader";
import Logo from "@/components/common/Logo";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import { getTextSize, TEXT_SIZE_EVENT } from "@/lib/text-size";

interface Item {
  href: string;
  label: string;
  icon: LucideIcon;
}
const HOME: Item = { href: "/dashboard", label: "h.dashboard", icon: Home };
const TABS: Item[] = [
  { href: "/fix", label: "ui.tab.fix", icon: Wrench },
  { href: "/documents", label: "ui.tab.manuals", icon: BookOpen },
  { href: "/search", label: "ui.tab.search", icon: Search },
  { href: "/status", label: "ui.tab.status", icon: Activity },
  { href: "/settings", label: "ui.tab.settings", icon: SlidersHorizontal },
];

/**
 * Shell for the app pages. Computers get a side menu, phones get tabs at the
 * bottom. The header shrinks and stays on both.
 */
export default function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const app = useAppDownload(false);
  const [size, setSize] = useState(0);
  useEffect(() => {
    setSize(getTextSize());
    const f = (e: Event) => setSize((e as CustomEvent<number>).detail);
    window.addEventListener(TEXT_SIZE_EVENT, f);
    return () => window.removeEventListener(TEXT_SIZE_EVENT, f);
  }, []);
  const canAdd = user?.role === "admin" || user?.role === "manager";

  const link = ({ href, label, icon: Icon }: Item) => {
    const on = pathname === href || pathname.startsWith(href + "/");
    return (
      <Link key={href} href={href} className={on ? "on" : ""} aria-current={on ? "page" : undefined}>
        <Icon strokeWidth={1.8} aria-hidden="true" />
        <span>{t(label)}</span>
      </Link>
    );
  };

  return (
    <div className="shell">
      <aside className="side">
        <Logo href="/dashboard" />
        <nav className="col" style={{ gap: 6 }} aria-label="Mend-x">
          {[HOME, ...TABS].map(link)}
        </nav>
        <div className="col" style={{ gap: 2, marginTop: "auto", paddingTop: 20 }}>
          {canAdd && link({ href: "/upload", label: "ui.p.upload.tag", icon: Upload })}
          {user?.role === "admin" && link({ href: "/admin", label: "ui.p.login.tabAdmin", icon: Lock })}
          {link({ href: "/help", label: "ui.nav.help", icon: HelpCircle })}
          {app.offer && (
            <button type="button" onClick={app.show}>
              <Download strokeWidth={1.8} aria-hidden="true" />
              {t("ui.getApp")}
            </button>
          )}
          <button type="button" onClick={logout}>
            <LogOut strokeWidth={1.8} aria-hidden="true" />
            {t("ui.signOut")}
          </button>
        </div>
      </aside>

      <div className="main">
        <ShrinkHeader app>
          <div className="flex items-center gap-2" style={{ maxWidth: 1034, margin: "0 auto" }}>
            <span className="tabs-logo">
              <Logo href="/dashboard" name={false} label={t("h.dashboard")} />
            </span>
            <MachinePicker />
            <div className="flex items-center" style={{ marginLeft: "auto" }}>
              <span className="apponly">
                <ThemeToggle />
              </span>
              <LanguageSelector variant="icon" />
            </div>
          </div>
        </ShrinkHeader>
        <main className="body" data-size={size || undefined}>{children}</main>
      </div>

      <nav className="tabs" aria-label="Mend-x">
        {TABS.map(link)}
      </nav>

      <AppDownloadSheet open={app.open} onClose={app.close} />
    </div>
  );
}
