"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Camera, ImagePlus, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

interface Props {
  onSend: (text: string, image?: string) => void;
  busy: boolean;
  initial?: string;
  big?: boolean;
  label?: string;
}

/** Makes a photo small enough to send over slow factory wifi. Falls back to the file as it is. */
async function readPhoto(file: File): Promise<string> {
  const raw = await new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result as string);
    r.onerror = () => no(r.error);
    r.readAsDataURL(file);
  });
  try {
    const img = new Image();
    img.src = raw;
    await img.decode();
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    if (scale === 1 && raw.length < 900_000) return raw;
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.86);
  } catch {
    return raw;
  }
}

export default function MessageInput({ onSend, busy, initial = "", big = false, label }: Props) {
  const { t } = useLanguage();
  const [text, setText] = useState(initial);
  const [photo, setPhoto] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [camera, setCamera] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    if (!text.trim() && !photo) {
      setMsg(t("h.typeFirst"));
      area.current?.focus();
      return;
    }
    onSend(text, photo ?? undefined);
    setText("");
    setPhoto(null);
    setMsg("");
  };
  const pick = async (f?: File) => {
    if (!f) return;
    try {
      setPhoto(await readPhoto(f));
      setMsg("");
    } catch {
      setMsg(t("h.photoFail"));
    }
  };

  return (
    <form className="col" style={{ gap: 14 }} onSubmit={submit}>
      <div>
        <label className="lbl" htmlFor="ask-text">{label ?? t("h.codeOrSee")}</label>
        <textarea
          id="ask-text"
          ref={area}
          className="inp"
          rows={big ? 3 : 2}
          maxLength={4000}
          style={{ resize: "vertical", display: "block" }}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setMsg("");
          }}
          onKeyDown={(e) => {
            // Enter sends; while an input method is still composing (Hindi, Chinese, Japanese) it must not
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
        />
      </div>
      {photo && (
        <div className="flex items-start gap-2 in">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt={t("h.photo")} style={{ maxHeight: 160, maxWidth: "calc(100% - 56px)", borderRadius: 16 }} />
          <button type="button" className="icb" onClick={() => setPhoto(null)} aria-label={t("h.delPhoto")}><X size={22} aria-hidden="true" /></button>
        </div>
      )}
      {msg && <p className="err in" role="alert">{msg}</p>}
      <div className="row" style={{ gap: 10 }}>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button type="button" className="btn btn2" style={{ padding: "6px 20px" }} onClick={() => file.current?.click()} disabled={busy}>
          <ImagePlus strokeWidth={1.8} aria-hidden="true" />
          {t("h.photo")}
        </button>
        <button type="button" className="btn btn2 apponly" style={{ padding: "6px 20px" }} onClick={() => setCamera(true)} disabled={busy}>
          <Camera strokeWidth={1.8} aria-hidden="true" />
          {t("h.camera")}
        </button>
        <button type="submit" className="btn" style={{ flex: "1 1 190px" }} disabled={busy}>
          {t("h.getSteps")} <ArrowRight className="go" strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      {camera && (
        <CameraSheet
          onClose={() => setCamera(false)}
          onPhoto={(p) => {
            setPhoto(p);
            setMsg("");
            setCamera(false);
          }}
        />
      )}
    </form>
  );
}

/** Live camera for computers. Phones use their own camera through the Photo button. */
function CameraSheet({ onPhoto, onClose }: { onPhoto: (data: string) => void; onClose: () => void }) {
  const { t } = useLanguage();
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"wait" | "on" | "fail">("wait");

  useEffect(() => {
    let stream: MediaStream | undefined;
    let closed = false;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
        if (closed) return s.getTracks().forEach((x) => x.stop());
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          await video.current.play();
        }
        setState("on");
      } catch {
        if (!closed) setState("fail");
      }
    })();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    return () => {
      closed = true;
      stream?.getTracks().forEach((x) => x.stop());
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shoot = () => {
    const v = video.current;
    if (!v?.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")!.drawImage(v, 0, 0);
    onPhoto(c.toDataURL("image/jpeg", 0.88));
  };

  return (
    <div className="veil" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={t("h.camera")} onClick={(e) => e.stopPropagation()}>
        {state === "fail" ? (
          <p className="err">{t("h.noCam")}</p>
        ) : (
          <video ref={video} playsInline muted style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 18, background: "#1b1816" }} />
        )}
        {state !== "fail" && (
          <button type="button" className="btn" onClick={shoot} disabled={state !== "on"}>
            <Camera aria-hidden="true" />
            {t("h.takePhoto")}
          </button>
        )}
        <button type="button" className="btn btn2" onClick={onClose}>{t("h.close")}</button>
      </div>
    </div>
  );
}
