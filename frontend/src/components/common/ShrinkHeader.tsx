"use client";

import { useEffect, useRef } from "react";

/**
 * Header that stays at the top and gets smaller once the page is scrolled.
 * It toggles one class from an IntersectionObserver, so scrolling never re-renders React.
 */
export default function ShrinkHeader({ app = false, children }: { app?: boolean; children: React.ReactNode }) {
  const mark = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mark.current || !("IntersectionObserver" in window)) return;
    const eye = new IntersectionObserver((es) => bar.current?.classList.toggle("small", !es[es.length - 1].isIntersecting));
    eye.observe(mark.current);
    return () => eye.disconnect();
  }, []);

  return (
    <>
      <span ref={mark} aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, width: 1, height: 24, pointerEvents: "none" }} />
      <div ref={bar} className={app ? "top app" : "top"}>
        <header>{children}</header>
      </div>
    </>
  );
}
