"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Globe, ShieldCheck, Zap } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

/**
 * Where the Android app is downloaded from. Set NEXT_PUBLIC_APK_URL when the
 * APK is hosted elsewhere; otherwise drop the file in public/ as mend-x.apk.
 */
export const APK_URL = process.env.NEXT_PUBLIC_APK_URL || "/mend-x.apk";
const DISMISS_KEY = "mendx_app_prompt_dismissed";
const DOWNLOADED_KEY = "mendx_app_downloaded";
const DOWNLOADED_EVENT = "mendx-app-downloaded";

function hasDownloaded(): boolean {
  try {
    return localStorage.getItem(DOWNLOADED_KEY) === "1";
  } catch {
    return false;
  }
}

/** Remember the download, so the app is not offered again on this device. */
function markDownloaded() {
  try {
    localStorage.setItem(DOWNLOADED_KEY, "1");
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(DOWNLOADED_EVENT));
}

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
 * `offer` is false once the app is installed or was downloaded on this device:
 * then no download button should be shown.
 */
export function useAppDownload(autoOpen = false) {
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState(false);

  useEffect(() => {
    const update = () => setOffer(!isInstalledApp() && !hasDownloaded());
    update();
    window.addEventListener(DOWNLOADED_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(DOWNLOADED_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    if (!autoOpen || isInstalledApp() || hasDownloaded()) return;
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

  return { open, show: () => setOpen(true), close, offer };
}

export default function AppDownloadSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLanguage();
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

  const intro = step === "intro";
  return (
    <div className="veil" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="apk-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="apk-title" className="h3" style={{ fontSize: 26 }}>
          {t(intro ? "ui.app.title" : "ui.app.started")}
        </h2>
        <p className="mute m0">{t(intro ? "h.appLead" : "ui.app.three")}</p>
        {intro ? (
          <>
            <ul className="list">
              <Feature icon={<Globe />} title={t("h.c4")} text={t("h.c4d")} />
              <Feature icon={<Zap />} tint="honey" title={t("ui.app.tap")} text={t("ui.app.tapText")} />
              <Feature icon={<ShieldCheck />} tint="sage" title={t("ui.app.safe")} text={t("ui.app.safeText")} />
            </ul>
            <a
              href={APK_URL}
              download="Mend-x.apk"
              className="btn"
              onClick={() => {
                markDownloaded();
                setStep("steps");
              }}
            >
              <Download aria-hidden="true" />
              {t("ui.app.download")}
            </a>
            <button type="button" className="btn btn2" onClick={onClose}>
              {t("ui.app.later")}
            </button>
            <p className="mute small-t m0">{t("ui.app.android")}</p>
          </>
        ) : (
          <>
            <ol className="list">
              {[1, 2, 3].map((n) => (
                <li key={n}>
                  <span className="numdot">{n}</span>
                  <span>{t(`ui.app.step${n}`)}</span>
                </li>
              ))}
            </ol>
            <p className="okbox">{t("ui.app.after")}</p>
            <button type="button" className="btn" onClick={onClose}>
              {t("ui.app.done")}
            </button>
            <a href={APK_URL} download="Mend-x.apk" className="linkb" style={{ textAlign: "center", lineHeight: "44px" }}>
              {t("ui.app.retry")}
            </a>
          </>
        )}
      </div>
    </div>
  );
}

function Feature({ icon, title, text, tint = "" }: { icon: React.ReactNode; title: string; text: string; tint?: string }) {
  return (
    <li>
      <span className={`ic ic-s ${tint}`} aria-hidden="true">
        {icon}
      </span>
      <span className="col">
        <b>{title}</b>
        <span className="mute">{text}</span>
      </span>
    </li>
  );
}
