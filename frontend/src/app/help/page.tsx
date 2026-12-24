"use client";

import React, { useState } from "react";
import { Search, TriangleAlert } from "lucide-react";
import ConsoleLayout from "@/components/console/ConsoleLayout";
import LandingLayout from "@/components/landing/LandingLayout";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

const CODES = ["E-04 / 104", "AL-24", "F30002", "HYD-LOW-01", "AXIS-LAG-08", "EMERG-STOP-00"];

export default function HelpPage() {
  const { user } = useAuth();
  // Signed-in workers keep their menu; visitors see the public site around the same page.
  return user ? (
    <ConsoleLayout>
      <Help />
    </ConsoleLayout>
  ) : (
    <LandingLayout>
      <main className="mx-wrap" style={{ paddingBlock: "clamp(28px, 5vw, 64px)" }}>
        <Help />
      </main>
    </LandingLayout>
  );
}

function Help() {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const alarms = CODES.map((code, i) => {
    const k = `ui.p.help.a${i + 1}`;
    return { code, system: t(`${k}s`), title: t(`${k}t`), cause: t(`${k}c`), action: t(`${k}a`) };
  }).filter((a) => [a.code, a.system, a.title, a.cause].some((v) => v.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="flex flex-col gap-12" style={{ maxWidth: 1040 }}>
      <div className="flex flex-col gap-5">
        <h1 className="mx-h2 mx-title">{t("ui.p.help.title")}</h1>
        <div className="mx-warn">
          <TriangleAlert strokeWidth={2.4} />
          <span>
            <b style={{ fontSize: 19 }}>{t("ui.p.help.lotoH")}</b>
            {t("ui.p.help.lotoText")}
          </span>
        </div>
      </div>

      <section className="mx-three">
        <div>
          <h2 className="mx-h3">{t("ui.p.help.askH")}</h2>
          <p>{t("ui.p.help.askText")}</p>
          <p>
            <b>{t("ui.p.help.askEx")}</b>
          </p>
        </div>
        <div>
          <h2 className="mx-h3">{t("ui.p.help.photoH")}</h2>
          <p>{t("ui.p.help.photoText")}</p>
          <ul style={{ margin: "8px 0 0", paddingLeft: 20, listStyle: "disc", color: "var(--text-secondary)" }}>
            {[1, 2, 3].map((n) => (
              <li key={n}>{t(`ui.p.help.photo${n}`)}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mx-h3">{t("ui.p.help.langH")}</h2>
          <p>{t("ui.p.help.langText")}</p>
          <p lang="hi">
            <b>“मशीन का हाइड्रोलिक प्रेशर कम हो रहा है, क्या चेक करें?”</b>
          </p>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap gap-4 items-center justify-between mb-5">
          <h2 className="mx-h2" style={{ fontSize: 28 }}>
            {t("ui.p.help.codesH")}
          </h2>
          <div className="mx-search" style={{ flex: "0 1 340px" }}>
            <Search />
            <input type="search" className="mx-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("ui.p.help.filter")} aria-label={t("ui.p.help.filter")} />
          </div>
        </div>
        {alarms.map((a) => (
          <article key={a.code} className="mx-alarm">
            <div>
              <span className="mx-lcd">{a.code}</span>
              <p className="mx-muted mx-small">{a.system}</p>
            </div>
            <div>
              <h3 className="mx-h3">{a.title}</h3>
              <p>
                <b>{t("ui.p.help.colAction")}.</b> {a.action}
              </p>
              <p style={{ color: "var(--text-secondary)" }}>
                {t("ui.p.help.colCause")}: {a.cause}
              </p>
            </div>
          </article>
        ))}
        {alarms.length === 0 && <p className="mx-muted">{t("ui.p.search.none")}</p>}
      </section>
    </div>
  );
}
