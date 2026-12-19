"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";

const INTRO_KEY = "tinybox.opened.v1";
let opened = false;

/** Drop the pre-hydration cover set by the inline script in app/layout.tsx. */
function uncover() {
  document.documentElement.removeAttribute("data-intro");
}

/** Loading this island never gates the storefront, even if the GPU is unavailable. */
export function RevealPlayer() {
  const panel = useRef<HTMLDialogElement>(null);
  const play = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const dialog = panel.current!;
    const stage = dialog.querySelector("canvas")!;
    const film = dialog.querySelector("video")!;
    const art = dialog.querySelector<HTMLElement>(".unboxing-art")!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & {connection?: {saveData?:boolean}}).connection?.saveData;
    let run = 0;
    let dispose: (() => void) | undefined;
    let stop: (() => void) | undefined;
    let flight: Animation | undefined;
    let heroPhoto: HTMLElement | undefined;
    let timer: number;
    let frame: number;

    // At the peak of the white flash, swap to the open-gift still the hero
    // uses and fly it onto the hero photo, so the intro lands on the page.
    // Returns false when the hero photo is not on screen (plain fade instead).
    function reveal(current: number) {
      if (current !== run) return false;
      const target = document.querySelector<HTMLElement>(".hero-photo");
      const to = target?.getBoundingClientRect();
      if (!target || !to || !to.width || to.bottom < 0 || to.top > innerHeight) return false;
      const from = art.getBoundingClientRect();
      heroPhoto = target;
      target.style.visibility = "hidden";
      dialog.dataset.reveal = "";
      clearTimeout(timer);
      timer = window.setTimeout(finish, 1700);
      flight = art.animate([
        { transform: "none" },
        { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` },
      ], { duration: 1000, easing: "cubic-bezier(.55,0,.2,1)", fill: "forwards" });
      flight.onfinish = () => { if (current === run) finish(); };
      return true;
    }

    function finish() {
      run++;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      stop?.();
      stop = undefined;
      dispose?.();
      dispose = undefined;
      if (dialog.open) dialog.close();
      flight?.cancel();
      flight = undefined;
      if (heroPhoto) heroPhoto.style.visibility = "";
      heroPhoto = undefined;
      dialog.removeAttribute("data-reveal");
      dialog.removeAttribute("data-playing");
      dialog.removeAttribute("data-bloom");
      stage.style.opacity = "";
      if (film.hasAttribute("src")) {
        film.pause();
        film.removeAttribute("src");
        film.load();
      }
      dialog.removeAttribute("data-film");
    }

    // Rendering a 3D foreground sequence on every phone can monopolise the GPU.
    // Reuse real rendered poses at 24 fps and advance the light cue on playback.
    async function playFilm(current: number) {
      film.muted = true;
      film.src = "/studio/opening.mp4";
      try {
        await film.play();
        if (current !== run) return;
        clearTimeout(timer);
        dialog.dataset.film = "";
        dialog.dataset.playing = "";
        timer = window.setTimeout(finish, 4200);
        const track = () => {
          if (current !== run) return;
          if (film.currentTime >= 2.04 || film.ended) {
            dialog.dataset.bloom = "";
            clearTimeout(timer);
            timer = window.setTimeout(finish, 1500); // replaced once the flash peaks
          } else frame = requestAnimationFrame(track);
        };
        track();
      } catch {
        if (current === run) finish();
      }
    }

    async function start() {
      if (reduce.matches || dialog.open) return uncover();
      const current = ++run;
      dialog.showModal();
      uncover();
      opened = true;
      try { sessionStorage.setItem(INTRO_KEY, "1"); } catch { /* in-memory flag still works */ }
      timer = window.setTimeout(finish, 2000);
      try {
        if (matchMedia("(max-width: 760px)").matches || !window.WebGL2RenderingContext) {
          return playFilm(current);
        }
        const [{ createGiftScene }, { gsap }] = await Promise.all([import("./gift-scene"), import("gsap")]);
        if (current !== run) return;
        const scene = await createGiftScene(stage);
        if (current !== run) { scene.dispose(); return; }
        dispose = scene.dispose;
        const pixels = Math.min(stage.clientWidth * Math.min(window.devicePixelRatio, 1.6), 1200);
        scene.resize(pixels, pixels / 1.4);
        scene.frame(0);
        clearTimeout(timer);
        stage.style.opacity = "1";
        dialog.dataset.playing = "";
        const clock = { seconds: 0 };
        // When the flight starts, it (not the timeline) ends the intro.
        const timeline = gsap.timeline({ onComplete: () => { if (!dialog.hasAttribute("data-reveal")) finish(); } });
        stop = () => timeline.kill();
        timeline.to(clock, {
          seconds: 2.54, duration: 2.54, ease: "none",
          onUpdate: () => scene.frame(clock.seconds),
        }).call(() => { dialog.dataset.bloom = ""; }, [], 2.04)
          .to({}, { duration: .72 }, 2.48);
      } catch {
        if (current === run) await playFilm(current);
      }
    }
    // Start the landing only when the white exposure has fully peaked, so the
    // swap to the still is never visible, however late frames arrive.
    const light = dialog.querySelector<HTMLElement>(".unboxing-light")!;
    const flashed = (e: AnimationEvent) => {
      if (e.animationName !== "full-exposure" || !dialog.hasAttribute("data-bloom") || dialog.hasAttribute("data-reveal")) return;
      if (!reveal(run)) {
        clearTimeout(timer);
        timer = window.setTimeout(finish, 850);
      }
    };
    light.addEventListener("animationend", flashed);
    play.current = start;
    const visibility = () => { if (document.hidden) finish(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); };
    document.addEventListener("visibilitychange", visibility);
    dialog.addEventListener("keydown", key);
    dialog.addEventListener("cancel", finish);
    dialog.addEventListener("wheel", finish, { passive: true });
    dialog.addEventListener("touchmove", finish, { passive: true });
    dialog.querySelector("button")!.addEventListener("click", finish);
    stage.addEventListener("webglcontextlost", finish);
    reduce.addEventListener("change", finish);
    let seen = opened;
    try { seen ||= sessionStorage.getItem(INTRO_KEY) === "1"; } catch { /* private mode */ }
    // Until the dialog opens, the cover from the inline script in app/layout.tsx
    // shows the same first frame, so the page never appears before the box.
    if (!seen && !saveData && !location.hash && !window.scrollY && !document.hidden) {
      frame = requestAnimationFrame(start);
    } else uncover();
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      dialog.removeEventListener("keydown", key);
      dialog.removeEventListener("cancel", finish);
      dialog.removeEventListener("wheel", finish);
      dialog.removeEventListener("touchmove", finish);
      dialog.querySelector("button")?.removeEventListener("click", finish);
      stage.removeEventListener("webglcontextlost", finish);
      reduce.removeEventListener("change", finish);
      light.removeEventListener("animationend", flashed);
      finish();
      // A Strict Mode remount keeps the dialog and reopens it; leaving Home does not.
      setTimeout(() => { if (!dialog.isConnected) uncover(); });
    };
  }, []);
  return (
    <>
      <button className="replay-gift" type="button" onClick={() => play.current()}>
        <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 4v6h6M3.4 10a9 9 0 1 1 1.3 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Replay unboxing
      </button>
      <dialog ref={panel} aria-label="A Tinybox gift opens" className="unboxing on-dark">
        <div className="unboxing-art" aria-hidden="true">
          <picture>
            <source media="(max-width: 760px)" srcSet="/studio/wrapped-small.webp" />
            <Image src="/studio/wrapped.webp" width="1680" height="1200" alt="" loading="eager" fetchPriority="high" unoptimized />
          </picture>
          <video muted playsInline preload="none" disablePictureInPicture />
          <canvas />
          {/* Same sources as the hero photo, so the landing is seamless. */}
          <picture className="unboxing-final">
            <source media="(max-width: 760px)" srcSet="/studio/unwrapped-small.webp" />
            <img src="/studio/unwrapped.webp" width="1680" height="1200" alt="" decoding="async" />
          </picture>
          {Array.from({ length: 26 }, (_, i) => (
            <i key={i} style={{ rotate: `${i * 137.5}deg`, animationDelay: `${1.08 + (i % 7) * .091}s`, animationDuration: `${.65 + (i % 5) * .114}s` }} />
          ))}
          <span className="unboxing-flare" />
        </div>
        <div className="unboxing-light" aria-hidden="true" />
        <button className="skip-gift" type="button">
          Skip intro <span aria-hidden="true">→</span>
        </button>
      </dialog>
    </>
  );
}
