"use client";

import { useRef, useState } from "react";
import { Camera, Image as ImageIcon, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

const MAX_SIDE = 1600;

/** Phone photos can be 10 MB. A code or label is still easy to read at this size, and it sends fast. */
async function shrink(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Fallback for formats this browser cannot draw: send the file as it is. */
const readAsIs = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

interface Props {
  id: string;
  label: string;
  hideLabel?: boolean;
  placeholder?: string;
  submitLabel: string;
  big?: boolean;
  busy?: boolean;
  initial?: string;
  onSubmit: (query: string, image?: string) => void;
}

/**
 * One box for every way of asking: type, take a photo, or choose one.
 * "Take a photo" opens the phone's own camera, which people already know how to use.
 */
export default function AskBox({ id, label, hideLabel, placeholder, submitLabel, big, busy, initial = "", onSubmit }: Props) {
  const { t } = useLanguage();
  const [value, setValue] = useState(initial);
  const [image, setImage] = useState<string | null>(null);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const ready = !busy && (value.trim() !== "" || image !== null);

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    shrink(file)
      .catch(() => readAsIs(file))
      .then(setImage)
      .catch(() => setImage(null));
  };

  const submit = () => {
    if (!ready) return;
    onSubmit(value.trim() || t("fx.photoQuery"), image ?? undefined);
    setValue("");
    setImage(null);
  };

  return (
    <div className="mx-field">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "mx-label"}>
        {label}
      </label>
      <div className="fx-box">
        {image && (
          <div className="fx-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" />
            <b>{t("fx.photoReady")}</b>
            <button type="button" className="mx-icon-btn" onClick={() => setImage(null)} aria-label={t("fx.removePhoto")}>
              <X />
            </button>
          </div>
        )}
        <textarea
          id={id}
          rows={big ? 2 : 1}
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <input ref={camera} type="file" accept="image/*" capture="environment" onChange={pick} hidden />
        <input ref={gallery} type="file" accept="image/*" onChange={pick} hidden />
        <div className="fx-box-row">
          {big ? (
            <>
              <button type="button" className="mx-btn mx-btn-secondary mx-touch-only" onClick={() => camera.current?.click()}>
                <Camera />
                {t("fx.photo")}
              </button>
              <button type="button" className="mx-btn mx-btn-secondary" onClick={() => gallery.current?.click()}>
                <ImageIcon />
                {t("fx.gallery")}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="mx-icon-btn mx-touch-only" onClick={() => camera.current?.click()} aria-label={t("fx.photo")}>
                <Camera />
              </button>
              <button type="button" className="mx-icon-btn" onClick={() => gallery.current?.click()} aria-label={t("fx.gallery")}>
                <ImageIcon />
              </button>
            </>
          )}
          <button type="button" className={`mx-btn mx-btn-primary${big ? " mx-btn-big" : ""}`} onClick={submit} disabled={!ready}>
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
