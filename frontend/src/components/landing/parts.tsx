"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import Glyphs from "@/components/landing/Glyphs";
import { useAuth } from "@/lib/auth-context";
import { useLanguage } from "@/lib/i18n/context";

export type Tint = "sky" | "sage" | "honey" | "coral";
export type Fact = [icon: LucideIcon, tint: Tint, title: string, text: string];

export const useFixHref = () => (useAuth().user ? "/fix" : "/login");

export function Go({ href, k, kind = "" }: { href: string; k: string; kind?: "" | "btn2" }) {
  const { t } = useLanguage();
  return (
    <Link href={href} className={`btn ${kind}`}>
      {t(k)} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />
    </Link>
  );
}

export function Facts({ items, three }: { items: Fact[]; three?: boolean }) {
  const { t } = useLanguage();
  return (
    <ul className={`cards${three ? " three" : ""}`}>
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

export function Hero({ title, lead, art, children }: { title: string; lead: string; art?: React.ReactNode; children: React.ReactNode }) {
  const { t } = useLanguage();
  return (
    <section className="hero">
      <Glyphs />
      <div className="wrap">
        <div className="hero-top">
          <h1 className="h1 up">{t(title, title)}</h1>
          <div className="hero-side up" style={{ "--k": 2 } as React.CSSProperties}>
            <p className="lead">{t(lead)}</p>
            <div className="cta">{children}</div>
          </div>
        </div>
        {art && <div className="up" style={{ "--k": 4, marginTop: "clamp(36px, 4.4vw, 64px)" } as React.CSSProperties}>{art}</div>}
      </div>
    </section>
  );
}

/** Heading of a section: a small label, the title, and a line beside it. */
export function Head({ tag, title, lead, center }: { tag?: string; title: string; lead?: string; center?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className={`head${center ? " center" : ""}`}>
      <div>
        {tag && <p className="eyebrow">{t(tag)}</p>}
        <h2 className="h2">{t(title)}</h2>
      </div>
      {lead && <p className="lead">{t(lead)}</p>}
    </div>
  );
}

/** Last words of a page. It sits on top of the footer and reads as one card with it. */
export function Band({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  const { t } = useLanguage();
  const fix = useFixHref();
  return (
    <section className="closing">
      <div className="closing-in">
        <h2 className="h2">{t(title)}</h2>
        <div className="col" style={{ gap: 20 }}>
          {lead && <p className="lead">{t(lead)}</p>}
          <div className="cta">
            <Go href={fix} k="ui.fix" />
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Sec({ id, short, children }: { id?: string; short?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={`sec${short ? " short" : ""}`}>
      <div className="wrap">{children}</div>
    </section>
  );
}
