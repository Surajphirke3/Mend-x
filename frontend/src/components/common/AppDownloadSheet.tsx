"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Check, Download, ShieldCheck, WifiOff, Zap } from "lucide-react";
import { useTheme } from "@/lib/theme-context";

/**
 * Where the Android app is downloaded from. Set NEXT_PUBLIC_APK_URL when the
 * APK is hosted elsewhere; otherwise drop the file in public/ as mend-x.apk.
 */
export const APK_URL = process.env.NEXT_PUBLIC_APK_URL || "/mend-x.apk";
const DISMISS_KEY = "mendx_app_prompt_dismissed";

type Step = "intro" | "steps";

/** True inside the installed app (its WebView adds "MendXApp" to the user agent) or a home-screen install. */
function isInstalledApp(): boolean {
  if (typeof window === "undefined") return false;
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches;
  return standalone || /MendXApp/i.test(navigator.userAgent);
}

/**
 * Controls the app download sheet. With autoOpen, it opens once on a phone
 * (Android or narrow screen) unless the visitor said "Not now" before.
 */
export function useAppDownload(autoOpen = false) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!autoOpen || isInstalledApp()) return;
    try {
      if (localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      /* storage blocked: still show it */
    }
    const phone = window.matchMedia("(max-width: 720px)").matches || /Android/i.test(navigator.userAgent);
    if (phone) setOpen(true);
  }, [autoOpen]);

  const close = useCallback(() => {
    setOpen(false);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  return { open, show: () => setOpen(true), close, installed: isInstalledApp() };
}

export default function AppDownloadSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme } = useTheme();
  const [step, setStep] = useState<Step>("intro");

  useEffect(() => {
    if (open) setStep("intro");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="mx-veil" onClick={onClose}>
      <div
        className="mx-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mx-apk-title"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="mx-grab" aria-hidden="true" />

        {step === "intro" ? (
          <>
            <div className="mx-phoneart" aria-hidden="true">
              <Image
                src={theme === "light" ? "/brand-icon-light.png" : "/brand-icon-dark.png"}
                alt=""
                width={30}
                height={30}
              />
              <span className="mx-phoneart-b">
                <Check className="w-4 h-4" strokeWidth={2.6} />
              </span>
            </div>
            <h2 id="mx-apk-title" className="mx-display text-center text-2xl font-semibold m-0">
              Get the Mend-x app
            </h2>
            <p className="text-center text-[17px] leading-7 text-[var(--text-secondary)] m-0">
              Use it on the factory floor, even with no internet.
            </p>
            <ul className="mx-feats">
              <Feature icon={<WifiOff className="w-5 h-5" />} title="Works offline" text="Manuals are saved on your phone" />
              <Feature icon={<Zap className="w-5 h-5" />} title="Opens in a tap" text="Right from your home screen" />
              <Feature icon={<ShieldCheck className="w-5 h-5" />} title="Free and safe" text="Made by Dimensity Labs" />
            </ul>
            <a
              href={APK_URL}
              download="Mend-x.apk"
              className="mx-btn mx-btn-primary mx-bigbtn"
              onClick={() => setStep("steps")}
            >
              <Download className="w-5 h-5" />
              Download the app
            </a>
            <button type="button" className="mx-later" onClick={onClose}>
              Not now, use the website
            </button>
            <p className="text-center text-sm text-[var(--text-muted)] m-0">For Android 8 or newer.</p>
          </>
        ) : (
          <>
            <div className="mx-phoneart" aria-hidden="true">
              <Download className="w-8 h-8" />
            </div>
            <h2 id="mx-apk-title" className="mx-display text-center text-2xl font-semibold m-0">
              Download started
            </h2>
            <p className="text-center text-[17px] text-[var(--text-secondary)] m-0">Three taps to install:</p>
            <ol className="mx-isteps">
              <li>
                <span className="mx-inum">1</span>
                <span>
                  Open <b>Mend-x.apk</b> from your notifications or Downloads.
                </span>
              </li>
              <li>
                <span className="mx-inum">2</span>
                <span>
                  If your phone asks, tap <b>Settings</b>, then <b>Allow from this source</b>.
                </span>
              </li>
              <li>
                <span className="mx-inum">3</span>
                <span>
                  Tap <b>Install</b>, then <b>Open</b>.
                </span>
              </li>
            </ol>
            <p className="text-center text-sm m-0" style={{ color: "var(--mx-ok-fg)" }}>
              After this, Mend-x works even with no internet.
            </p>
            <button type="button" className="mx-btn mx-btn-primary mx-bigbtn" onClick={onClose}>
              Done
            </button>
            <a href={APK_URL} download="Mend-x.apk" className="mx-later text-center grid place-items-center no-underline">
              Download did not start? Try again
            </a>
          </>
        )}
      </div>
    </div>
  );
}

function Feature({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <li>
      <span className="mx-fi" aria-hidden="true">
        {icon}
      </span>
      <span className="flex flex-col text-[15px] leading-[21px] text-[var(--text-muted)]">
        <b className="text-base text-[var(--text-primary)]">{title}</b>
        {text}
      </span>
    </li>
  );
}
