"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

export type Tint = "sky" | "sage" | "honey" | "coral";
export type Fact = [icon: LucideIcon, tint: Tint, title: string, text: string];

export const useFixHref = () => (useAuth().user ? "/fix" : "/login");

export function Go({ href, k, kind = "" }: { href: string; k: string; kind?: "" | "btn2" | "btn3" }) {
  const { t } = useLanguage();
  return (
    <Link href={href} className={`btn ${kind}`}>
      {t(k)} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />
    </Link>
  );
}

export function Facts({ items, three, more }: { items: Fact[]; three?: boolean; more?: boolean }) {
  const { t } = useLanguage();
  return (
    <ul className={`cards${three ? " three" : ""}${more ? " pc-only" : ""}`}>
      {items.map(([Icon, tint, title, text]) => (
        <li key={title}>
          <span className={`ic ${tint}`}>
            <Icon aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="h3">{t(title)}</h3>
            <p>{t(text)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Steps that open one at a time when tapped. */
export function OpenSteps({ items }: { items: [title: string, text: string][] }) {
  const { t } = useLanguage();
  const [k, setK] = useState(0);
  return (
    <ol className="plain col" style={{ gap: 10 }}>
      {items.map(([title, text], i) => (
        <li key={title}>
          <button type="button" className={`tile w-full flex items-start gap-4${i === k ? " glass" : ""}`} aria-expanded={i === k} onClick={() => setK(i)}>
            <span className={`numdot${i === k ? " now" : ""}`}>{i + 1}</span>
            <span style={{ paddingTop: 4, fontSize: 18 }}>
              {t(title)}
              {i === k && <span className="more">{t(text)}</span>}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function Hero({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <section className="sec first short">
      <div className="wrap in" style={{ gap: 20, padding: "clamp(20px, 5vw, 64px) 0" }}>
        <h1 className="h1" style={{ maxWidth: "14em" }}>{t(title)}</h1>
        <p className="lead">{t(lead)}</p>
        <div className="cta">{children}</div>
      </div>
    </section>
  );
}

export function Band({ title, lead, children, art }: { title: string; lead?: string; children?: React.ReactNode; art?: React.ReactNode }) {
  const { t } = useLanguage();
  const fix = useFixHref();
  return (
    <section className="sec band short" style={{ minHeight: "26rem" }}>
      <div className="wrap" style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        <div className="col" style={{ flex: "1 1 320px", gap: 18 }}>
          <h2 className="h2" style={{ maxWidth: "13em" }}>{t(title)}</h2>
          {lead && <p className="lead" style={{ color: "#dce8f1" }}>{t(lead)}</p>}
          {children && <div className="cta"><Go href={fix} k="ui.fix" kind="btn3" />{children}</div>}
        </div>
        {!children && <Go href={fix} k="ui.fix" kind="btn3" />}
        {art && <div className="bandart">{art}</div>}
      </div>
    </section>
  );
}

export function Sec({ id, bg, short, children }: { id?: string; bg?: string; short?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={`sec${short ? " short" : ""}`} style={bg ? { background: `var(--g-${bg})` } : undefined}>
      <div className="wrap">{children}</div>
    </section>
  );
}
