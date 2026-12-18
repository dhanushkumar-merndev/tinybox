"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let scroll: Lenis | undefined;

    // Stop any outstanding wheel momentum as soon as a modal opens. Its
    // contents keep native scrolling, including long bags and filter lists.
    const syncDialog = () => {
      if (document.querySelector("dialog[open]")) scroll?.stop();
      else scroll?.start();
    };
    const dialogs = new MutationObserver((changes) => {
      if (scroll?.isStopped || changes.some(change => change.target instanceof HTMLDialogElement)) {
        syncDialog();
      }
    });
    const configure = () => {
      dialogs.disconnect();
      scroll?.destroy();
      scroll = undefined;
      if (reduce.matches) return;

      scroll = new Lenis({
        autoRaf: true,
        lerp: 0.14,
        syncTouch: false,
        stopInertiaOnNavigate: true,
        prevent: element => element instanceof HTMLDialogElement || element instanceof HTMLTextAreaElement,
      });
      dialogs.observe(document.body, {
        subtree: true, childList: true, attributeFilter: ["open"],
      });
      syncDialog();
    };
    const reset = () => scroll?.reset();
    const onKey = (event: KeyboardEvent) => {
      if (["Tab", " ", "Home", "End", "PageUp", "PageDown", "ArrowUp", "ArrowDown"].includes(event.key)) reset();
    };

    configure();
    reduce.addEventListener("change", configure);
    window.addEventListener("popstate", reset);
    window.addEventListener("hashchange", reset);
    window.addEventListener("keydown", onKey);
    return () => {
      dialogs.disconnect();
      scroll?.destroy();
      reduce.removeEventListener("change", configure);
      window.removeEventListener("popstate", reset);
      window.removeEventListener("hashchange", reset);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return null;
}
