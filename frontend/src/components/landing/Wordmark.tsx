"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

/** Each letter runs through other signs before it settles on the name. */
const LETTERS = [
  ["#", "4", "W", "N", "M"],
  ["3", "6", "0", "c", "e"],
  ["7", "1", "r", "h", "n"],
  ["0", "8", "b", "q", "d"],
  ["/", "+", "=", "_", "-"],
  ["%", "*", "k", "v", "x"],
];
const LAST = 6 + (LETTERS.length - 1) * 4;

export default function Wordmark() {
  const box = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(LAST);

  useEffect(() => {
    if (!box.current || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const eye = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        eye.disconnect();
        let n = 0;
        setTick(0);
        timer = setInterval(() => {
          setTick(++n);
          if (n >= LAST) clearInterval(timer);
        }, 85);
      },
      { threshold: 0.4 }
    );
    eye.observe(box.current);
    return () => {
      eye.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="mega" ref={box} aria-hidden="true">
      <p className="wordmark">
        <Image src="/brand-icon-light.png" alt="" width={350} height={280} className="dark:hidden" />
        <Image src="/brand-icon-dark.png" alt="" width={390} height={280} className="hidden dark:block" />
        {LETTERS.map((set, i) => {
          const settled = tick >= 6 + i * 4;
          return (
            <span key={i} data-settled={settled}>
              {settled ? set[set.length - 1] : set[(tick + i) % (set.length - 1)]}
            </span>
          );
        })}
      </p>
    </div>
  );
}
