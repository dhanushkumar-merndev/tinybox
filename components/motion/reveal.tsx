"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Stagger offset in ms (e.g. index * 80). */
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "header";
};

/**
 * Section reveal (AGENTS.md §3 motion rules):
 * - 400ms opacity + ≤12px translate, runs once
 * - server HTML is fully visible (works without JS)
 * - elements already on screen at load are never hidden (no flash)
 * - disabled under prefers-reduced-motion
 */
export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"static" | "hidden" | "shown">("static");

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only animate content that starts below the fold.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;

    // Hide in a layout effect so it happens before first paint (no flash).
    setState("hidden");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style: CSSProperties | undefined =
    state === "static"
      ? undefined
      : {
          opacity: state === "shown" ? 1 : 0,
          translate: state === "shown" ? "0 0" : "0 12px",
          transition: `opacity var(--duration-reveal) var(--ease-out) ${delay}ms, translate var(--duration-reveal) var(--ease-out) ${delay}ms`,
        };

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      className={className}
      style={style}
    >
      {children}
    </Tag>
  );
}
