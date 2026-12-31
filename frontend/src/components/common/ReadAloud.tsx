"use client";

import { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

/** Novelty voices that Macs list next to the normal ones. */
const JOKES = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eddy|flo|fred|good news|grandma|grandpa|hysterical|jester|junior|kathy|organ|ralph|reed|rocko|sandy|shelley|superstar|trinoids|whisper|wobble|zarvox)\b/i;

/** Reads the steps aloud with a voice stored on the device, so it needs no internet. Hidden when the device has none for this language. */
export default function ReadAloud({ lines, lang }: { lines: string[]; lang: string }) {
  const { t } = useLanguage();
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [on, setOn] = useState(false);
  const text = lines.join("\n");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const find = () => {
      const ours = speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().split(/[-_]/)[0] === lang);
      setVoice(ours.find((v) => v.default) ?? ours.find((v) => !JOKES.test(v.name)) ?? ours[0] ?? null);
    };
    find();
    speechSynthesis.addEventListener?.("voiceschanged", find);
    return () => speechSynthesis.removeEventListener?.("voiceschanged", find);
  }, [lang]);

  // Stop when the words change or the page closes
  useEffect(() => () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    setOn(false);
  }, [text, lang]);

  if (!voice) return null;

  const toggle = () => {
    speechSynthesis.cancel();
    if (on) {
      setOn(false);
      return;
    }
    // One sentence at a time: some phones cut off long texts
    lines.forEach((line, i) => {
      const say = new SpeechSynthesisUtterance(line);
      say.voice = voice;
      say.lang = voice.lang;
      say.rate = 0.9;
      if (i === lines.length - 1) say.onend = () => setOn(false);
      say.onerror = () => setOn(false);
      speechSynthesis.speak(say);
    });
    setOn(true);
  };

  return (
    <button type="button" className={`chip${on ? " on" : ""}`} aria-pressed={on} onClick={toggle}>
      {on ? <Square size={18} aria-hidden="true" /> : <Volume2 size={20} strokeWidth={1.8} aria-hidden="true" />}
      {t(on ? "h.quiet" : "h.listen")}
    </button>
  );
}
