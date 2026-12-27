"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Download, HelpCircle, Home, Lock, LogOut, Moon, Sun, Upload } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import MachinePicker from "@/components/common/MachinePicker";
import RequireUser from "@/components/common/RequireUser";
import AppDownloadSheet, { useAppDownload } from "@/components/common/AppDownloadSheet";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";
import { machineLabel, useMachines } from "@/lib/machine";
import { getTextSize, setTextSize } from "@/lib/text-size";
import { useTheme } from "@/lib/theme-context";

export default function SettingsPage() {
  return (
    <RequireUser>
      <Settings />
    </RequireUser>
  );
}

function Settings() {
  const { t, language, languages, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { machine } = useMachines();
  const app = useAppDownload(false);
  const [size, setSize] = useState(0);
  useEffect(() => setSize(getTextSize()), []);
  const canAdd = user?.role === "admin" || user?.role === "manager";

  const links = [
    { href: "/dashboard", k: "h.dashboard", icon: Home, show: true },
    { href: "/upload", k: "ui.p.upload.tag", icon: Upload, show: canAdd },
    { href: "/admin", k: "ui.p.login.tabAdmin", icon: Lock, show: user?.role === "admin" },
    { href: "/help", k: "ui.nav.help", icon: HelpCircle, show: true },
  ].filter((l) => l.show);
  const row = { minHeight: 56, padding: "6px 8px", gap: 14, borderRadius: 14, width: "100%", border: 0, background: "none", color: "var(--ink)", textDecoration: "none", fontWeight: 600, fontSize: 17, textAlign: "left" } as const;

  return (
    <ConsoleLayout>
      <h1 className="pt">{t("ui.tab.settings")}</h1>

      <section className="card col" style={{ gap: 14 }}>
        <h2 className="h3">{t("h.yourMachine")}</h2>
        <div className="row justify-between" style={{ gap: 12 }}>
          <b style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{machine ? machineLabel(machine) : t("ui.p.search.allMachines")}</b>
          <MachinePicker plain label={t(machine ? "h.change" : "h.pick")} />
        </div>
      </section>

      <section className="card col" style={{ gap: 14 }}>
        <h2 className="h3">{t("nav.language", "Language")}</h2>
        <div className="row" style={{ gap: 8 }}>
          {languages.map((l) => (
            <button key={l.code} type="button" lang={l.code} className={`chip${l.code === language ? " on" : ""}`} aria-pressed={l.code === language} onClick={() => setLanguage(l.code)}>
              {l.code === language && <Check size={18} aria-hidden="true" />}
              {l.nativeName}
            </button>
          ))}
        </div>
      </section>

      <div className="two" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))" }}>
        <section className="card col" style={{ gap: 14 }}>
          <h2 className="h3">{t("h.textSize")}</h2>
          <div className="row" style={{ gap: 8 }}>
            {["h.sz0", "h.sz1", "h.sz2"].map((k, i) => (
              <button
                key={k}
                type="button"
                className={`chip${i === size ? " on" : ""}`}
                aria-pressed={i === size}
                onClick={() => {
                  setSize(i);
                  setTextSize(i);
                }}
              >
                {t(k)}
              </button>
            ))}
          </div>
        </section>
        <section className="card col" style={{ gap: 14 }}>
          <h2 className="h3">{t("h.colours")}</h2>
          <div className="row" style={{ gap: 8 }}>
            {([["light", "h.light", Sun], ["dark", "h.dark", Moon]] as const).map(([v, k, Icon]) => (
              <button key={v} type="button" className={`chip${theme === v ? " on" : ""}`} aria-pressed={theme === v} onClick={() => setTheme(v)}>
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                {t(k)}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="card col" style={{ gap: 6 }}>
        <h2 className="h3">{t("h.more")}</h2>
        {user && <p className="mute" style={{ margin: "0 0 6px", overflowWrap: "anywhere" }}>{t("h.signedAs")} {user.full_name || user.email}</p>}
        {links.map(({ href, k, icon: Icon }) => (
          <Link key={href} href={href} className="rowlink flex items-center" style={row}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
            <span className="flex-1">{t(k)}</span>
            <ChevronRight size={20} aria-hidden="true" />
          </Link>
        ))}
        {app.offer && (
          <button type="button" className="rowlink flex items-center" style={row} onClick={app.show}>
            <Download size={22} strokeWidth={1.8} aria-hidden="true" />
            {t("ui.getApp")}
          </button>
        )}
        <button type="button" className="rowlink flex items-center" style={{ ...row, color: "var(--coral-i)" }} onClick={logout}>
          <LogOut size={22} strokeWidth={1.8} aria-hidden="true" />
          {t("ui.signOut")}
        </button>
      </section>
      <AppDownloadSheet open={app.open} onClose={app.close} />
    </ConsoleLayout>
  );
}
