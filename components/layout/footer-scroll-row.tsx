"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function FooterScrollRow({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const mouseOverRow = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const viewport = row.current;
    if (!viewport || paused) return;

    const mobileMotion = window.matchMedia("(width < 48rem) and (prefers-reduced-motion: no-preference)");
    let direction = 1;
    const timer = window.setInterval(() => {
      if (!mobileMotion.matches || document.hidden || mouseOverRow.current || viewport.querySelector(":focus-visible")) return;

      const end = viewport.scrollWidth - viewport.clientWidth;
      if (end <= 0) return;
      if (viewport.scrollLeft >= end - 1) direction = -1;
      if (viewport.scrollLeft <= 0) direction = 1;
      viewport.scrollLeft += direction;
    }, 40);

    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <>
      <div
        ref={row}
        onMouseEnter={() => { mouseOverRow.current = true; }}
        onMouseLeave={() => { mouseOverRow.current = false; }}
        onPointerDown={(event) => {
          if (event.pointerType === "touch") setPaused(true);
        }}
        className="mt-1 overflow-x-auto overscroll-x-contain px-2 py-1.5 md:overflow-visible"
      >
        {children}
      </div>
      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-label={`${paused ? "Resume" : "Pause"} automatic scrolling for ${label}`}
        className="min-h-11 px-3 text-xs text-blush underline underline-offset-4 md:hidden motion-reduce:hidden"
      >
        {paused ? "Resume scrolling" : "Pause scrolling"}
      </button>
    </>
  );
}
