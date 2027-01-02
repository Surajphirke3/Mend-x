"use client";

import { useEffect, useState } from "react";

const SIGNS = Array.from("F30002E04104ALHYDLOW01AXISLAG08EMERGSTOP-/#°");
const COLS = 30;
const SIZE = COLS * 9;

/** Hero background: a faint grid of the letters and digits of alarm codes that keeps rewriting itself. */
export default function Glyphs() {
  const [cells, setCells] = useState(() => Array.from({ length: SIZE }, (_, i) => (i * 7 + Math.floor(i / COLS) * 13) % SIGNS.length));
  const [hot, setHot] = useState<number[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (document.hidden || window.scrollY > 500) return;
      const picks = Array.from({ length: 6 }, () => [Math.floor(Math.random() * SIZE), Math.floor(Math.random() * SIGNS.length)]);
      setCells((prev) => {
        const next = prev.slice();
        picks.forEach(([cell, sign]) => (next[cell] = sign));
        return next;
      });
      setHot(picks.map(([cell]) => cell));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="glyphs" aria-hidden="true">
      {cells.map((sign, i) => (
        <span key={i} data-hot={hot.includes(i)} style={{ "--d": `${Math.round(((i % COLS) + Math.floor(i / COLS) * 1.8) * 26)}ms` } as React.CSSProperties}>
          {SIGNS[sign]}
        </span>
      ))}
    </div>
  );
}
