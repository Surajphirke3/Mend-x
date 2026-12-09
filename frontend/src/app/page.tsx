"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  ClipboardList,
  Clock,
  FileText,
  FolderUp,
  ListChecks,
  MessageSquareText,
  Route,
  Timer,
  TrendingDown,
  WifiOff,
  Wrench,
  Zap,
} from "lucide-react";
import LandingLayout from "@/components/landing/LandingLayout";
import { useTheme } from "@/lib/theme-context";
import { useAuth } from "@/lib/auth-context";

const BRANDS = ["Haas", "Siemens", "KUKA", "FANUC", "ABB", "Allen-Bradley", "Bosch Rexroth", "Beckhoff", "Yaskawa", "Mitsubishi"];

const FACTS = [
  { icon: TrendingDown, value: "$260K", label: "lost every hour a line is stopped" },
  { icon: Clock, value: "4.5 h", label: "to find the right page in a thick manual" },
  { icon: Zap, value: "8 s", label: "with Mend-x", brand: true },
];

const MODELS = [
  { name: "Nord", logo: "nord", desc: "Quick answers for simple codes.", speed: 95, detail: 25, time: "Instant" },
  { name: "Forge", logo: "forge", desc: "Step-by-step repairs.", speed: 60, detail: 60, time: "In a second or two" },
  { name: "Apex", logo: "apex", desc: "A careful check for big breakdowns.", speed: 30, detail: 95, time: "In a few seconds" },
];

const FLOW = [
  { icon: Camera, text: "Type the code or take a photo" },
  { icon: BookOpen, text: "Mend-x opens your machine’s manual" },
  { icon: Route, text: "It picks the right helper" },
  { icon: ListChecks, text: "You get simple steps, with the page number" },
];

const FEATURES = [
  { icon: FileText, text: "Shows the manual page" },
  { icon: Wrench, text: "Pick your machine once" },
  { icon: WifiOff, text: "Works without internet" },
  { icon: FolderUp, text: "Add your own manuals" },
  { icon: ClipboardList, text: "Keeps a record of every fix" },
  { icon: MessageSquareText, text: "Plain, simple steps" },
];

const FAQ = [
  {
    q: "Can I trust the answers?",
    a: "Yes. Every step comes from your machine’s manual. If it is not in the manual, Mend-x tells you instead of guessing.",
  },
  { q: "Does it work without internet?", a: "Yes. Install the Android app, or run Mend-x on a small box inside your factory." },
  { q: "How do I add a manual?", a: "Upload the PDF once. Everyone working on that machine can then use it." },
  {
    q: "Which languages does it speak?",
    a: "English, Hindi, Marathi, Gujarati, Tamil, German, Spanish, French, Chinese and Japanese.",
  },
];

export default function HomePage() {
  const { theme } = useTheme();
  const { user } = useAuth();
  const fixHref = user ? "/dashboard" : "/login";
  const sfx = theme === "light" ? "light" : "dark";

  return (
    <LandingLayout>
      <main id="top" className="mx-wrap">
        {/* Hero */}
        <section className="mx-grid-bg" style={{ padding: "72px 0", display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
            <h1 className="mx-h1 mx-rise">
              From failure to <span className="mx-uline">function.</span>
            </h1>
            <p className="mx-lead mx-rise mx-d1">
              Machine stopped? Type the code from its screen. Get simple steps to fix it, straight from the manual.
            </p>
            <div className="mx-hero-btns mx-rise mx-d2" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href={fixHref} className="mx-btn mx-btn-primary">
                Fix a machine <ArrowRight className="w-5 h-5 mx-arrow" />
              </Link>
              <a href="#how" className="mx-btn mx-btn-secondary">
                See how it works
              </a>
            </div>
          </div>

          <div className="mx-card mx-hero-card mx-rise mx-d3" style={{ flex: "1 1 400px", minWidth: 0 }}>
            <div
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: "1px solid var(--border)", background: "var(--mx-panel)" }}
            >
              <span className="text-sm font-semibold">Your fix</span>
              <span className="mx-pill">From the manual</span>
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
                <span className="mx-code">Alarm 102</span>
                <span className="font-semibold">Spindle too hot, Haas VF-4</span>
              </div>
              <ol className="mx-steps text-[15px] leading-6" style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8 }}>
                <li>Switch off and lock the power.</li>
                <li>Clean the dust from the fan opening.</li>
                <li>Wait 10 minutes, then run at half speed.</li>
              </ol>
              <p className="m-0 pt-3 text-sm text-[var(--text-muted)]" style={{ borderTop: "1px solid var(--border)" }}>
                From the Haas VF-4 manual
              </p>
            </div>
            <div className="mx-done">
              <Check className="w-[18px] h-[18px]" strokeWidth={2.4} /> Machine running again
            </div>
          </div>
        </section>

        {/* Brands */}
        <section
          aria-label="Supported equipment"
          style={{ padding: "20px 0", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", display: "flex", gap: 32, alignItems: "center" }}
        >
          <span className="text-sm text-[var(--text-muted)] whitespace-nowrap mx-hide-phone">Works with manuals from</span>
          <div className="mx-roll">
            <div className="mx-roll-track">
              {[...BRANDS, ...BRANDS].map((b, i) => (
                <span key={i} aria-hidden={i >= BRANDS.length} className="whitespace-nowrap text-[var(--text-secondary)]">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Problem */}
        <section id="problem" className="mx-section" style={{ borderTop: 0 }}>
          <span className="mx-eyebrow">The problem</span>
          <h2 className="mx-h2">Finding the fix takes too long.</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {FACTS.map((f) => (
              <div
                key={f.value}
                className="mx-card mx-lift mx-tile"
                style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12, borderColor: f.brand ? "var(--mx-brand)" : undefined }}
              >
                <span className="mx-ic" style={f.brand ? { background: "var(--mx-ok-bg)", color: "var(--mx-brand)" } : undefined}>
                  <f.icon className="w-7 h-7" />
                </span>
                <span className="mx-display text-5xl font-semibold" style={{ color: f.brand ? "var(--mx-brand)" : undefined }}>
                  {f.value}
                </span>
                <span className="text-[var(--text-secondary)]">{f.label}</span>
              </div>
            ))}
          </div>
          <p className="m-0 text-sm text-[var(--text-muted)]">Figures from industry downtime studies and Mend-x internal tests.</p>
        </section>

        {/* Models */}
        <section id="models" className="mx-section">
          <span className="mx-eyebrow">Smart helpers</span>
          <h2 className="mx-h2">The right helper for every problem.</h2>
          <p className="mx-lead" style={{ marginTop: -12 }}>
            Easy problems get a quick answer. Hard ones get a careful check. Mend-x picks for you.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
            {MODELS.map((m) => (
              <Link key={m.name} href={`/models/${m.logo}`} className="mx-card mx-lift no-underline text-inherit" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                <span className="mx-display text-2xl font-semibold">{m.name}</span>
                <Image src={`/${m.logo}-${sfx}.png`} alt={`${m.name} logo`} width={88} height={88} className="mx-model-logo" style={{ objectFit: "contain" }} />
                <p className="m-0 text-[var(--text-secondary)]">{m.desc}</p>
                <div className="text-sm" style={{ display: "grid", gridTemplateColumns: "56px 1fr", gap: "8px 12px", alignItems: "center" }}>
                  <span className="text-[var(--text-muted)]">Speed</span>
                  <span className="mx-meter"><i style={{ width: `${m.speed}%` }} /></span>
                  <span className="text-[var(--text-muted)]">Detail</span>
                  <span className="mx-meter"><i style={{ width: `${m.detail}%` }} /></span>
                </div>
                <span className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)]">
                  <Timer className="w-4 h-4" /> {m.time}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-section">
          <span className="mx-eyebrow">4 simple steps</span>
          <h2 className="mx-h2">How it works</h2>
          <ol className="mx-flow">
            {FLOW.map((s) => (
              <li key={s.text} className="mx-tile">
                <span className="mx-ic">
                  <s.icon className="w-6 h-6" />
                </span>
                {s.text}
              </li>
            ))}
          </ol>
        </section>

        {/* Features */}
        <section className="mx-section">
          <span className="mx-eyebrow">Why Mend-x</span>
          <h2 className="mx-h2">Made for the factory floor.</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "20px 24px" }}>
            {FEATURES.map((f) => (
              <div key={f.text} className="mx-tile" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="mx-ic">
                  <f.icon className="w-6 h-6" />
                </span>
                <span className="font-semibold text-[17px]">{f.text}</span>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-section" style={{ flexDirection: "row", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 12 }}>
            <span className="mx-eyebrow">Help</span>
            <h2 className="mx-h2">Common questions</h2>
          </div>
          <div className="mx-faq" style={{ flex: "2 1 480px" }}>
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  {f.q}
                  <span aria-hidden="true">+</span>
                </summary>
                <p className="m-0 mt-2 text-[var(--text-secondary)] leading-7">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing band */}
        <section className="mx-cta">
          <h2 className="mx-h2" style={{ color: "inherit", maxWidth: 560 }}>
            Machine down? Let’s get it running.
          </h2>
          <Link href={fixHref} className="mx-btn mx-btn-secondary">
            Fix a machine <ArrowRight className="w-5 h-5 mx-arrow" />
          </Link>
        </section>
      </main>
    </LandingLayout>
  );
}
