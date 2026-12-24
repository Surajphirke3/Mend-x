"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, ShieldCheck, Smartphone, WifiOff } from "lucide-react";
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

  const title = t(step === "intro" ? "ui.app.title" : "ui.app.started");

  return (
    <div className="mx-veil" onClick={onClose}>
      <div className="mx-sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2 className="mx-h2" style={{ fontSize: 28 }}>
          {title}
        </h2>
        {step === "intro" ? (
          <>
            <p className="m-0" style={{ color: "var(--text-secondary)" }}>
              {t("ui.app.lead")}
            </p>
            <ul className="mx-list">
              {[
                { icon: WifiOff, title: "ui.app.offline", text: "ui.app.offlineText" },
                { icon: Smartphone, title: "ui.app.tap", text: "ui.app.tapText" },
                { icon: ShieldCheck, title: "ui.app.safe", text: "ui.app.safeText" },
              ].map((f) => (
                <li key={f.title} style={{ fontSize: 17, padding: "12px 0" }}>
                  <f.icon />
                  <span>
                    {t(f.title)}
                    <span className="block mx-muted" style={{ fontWeight: 400 }}>
                      {t(f.text)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <a
              href={APK_URL}
              download="Mend-x.apk"
              className="mx-btn mx-btn-primary mx-btn-big"
              onClick={() => {
                markDownloaded();
                setStep("steps");
              }}
            >
              <Download />
              {t("ui.app.download")}
            </a>
            <button type="button" className="mx-btn mx-btn-quiet" onClick={onClose}>
              {t("ui.app.later")}
            </button>
            <p className="m-0 mx-small mx-muted text-center">{t("ui.app.android")}</p>
          </>
        ) : (
          <>
            <p className="m-0">{t("ui.app.three")}</p>
            <ol style={{ margin: 0, paddingLeft: 24, listStyle: "decimal", display: "grid", gap: 12, fontSize: 18 }}>
              <li>{t("ui.app.step1")}</li>
              <li>{t("ui.app.step2")}</li>
              <li>{t("ui.app.step3")}</li>
            </ol>
            <div className="mx-note ok">{t("ui.app.after")}</div>
            <button type="button" className="mx-btn mx-btn-primary mx-btn-big" onClick={onClose}>
              {t("ui.app.done")}
            </button>
            <a href={APK_URL} download="Mend-x.apk" className="mx-btn mx-btn-quiet">
              {t("ui.app.retry")}
            </a>
          </>
        )}
      </div>
    </div>
  );
}
