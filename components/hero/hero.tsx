import Link from "next/link";
import { Sparkle } from "@/components/editorial/brand-motif";
import { RevealPlayer } from "./reveal-player";
import "@/styles/hero.css";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="22" height="18" viewBox="0 0 22 18" fill="none" aria-hidden="true">
      <path d="M1 9h19m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero() {
  return (
    <section className="home-hero" id="hero" aria-labelledby="hero-title">
      <div className="container-page hero-inside">
        <div className="hero-copy">
          <p className="tiny-label"><Sparkle size={16} /> Personalised photo gifts</p>
          <h1 id="hero-title">Little gifts,<br /><em>big memories.</em></h1>
          <p className="hero-text">Turn your favourite photos into prints, magazines and keepsakes made just for them.</p>
          <div className="hero-links">
            <Link href="/shop" className="studio-cta">Shop gifts <Arrow /></Link>
            <Link href="#how-to-order" className="ink-link">How it works</Link>
          </div>
        </div>
        <div className="hero-visual">
          <svg aria-hidden="true" fill="none" viewBox="0 0 700 500" className="hero-orbit">
            <path d="M135 408C-168 421 277 49 602 63C855 75 541 395 131 414" stroke="currentColor" strokeWidth=".85" />
            <path d="M68 408C-26 364 270 108 602 74" stroke="currentColor" strokeWidth=".7" />
            <path className="orbit-glint" pathLength="100" d="M135 408C-168 421 277 49 602 63C855 75 541 395 131 414" stroke="#e8c27a" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          {/* The open gift in separate layers rendered from the same 3D scene
              (pnpm render:gift): the box stays put, the lid and prints float. */}
          <div className="hero-photo" role="img" aria-label="Open burgundy Tinybox gift with a gold bow and three floating photo prints">
            {["base", "lid", "print1", "print2", "print3"].map((part) => (
              // eslint-disable-next-line @next/next/no-img-element -- pre-sized responsive layers
              <img
                key={part}
                className={`hero-layer hero-layer--${part}`}
                src={`/studio/layers/${part}.webp`}
                srcSet={`/studio/layers/${part}-small.webp 756w, /studio/layers/${part}.webp 1680w`}
                sizes="(max-width: 760px) 97vw, 60vw"
                width="1680" height="1200" alt="" decoding="async"
                loading="eager" fetchPriority={part === "base" ? "high" : "auto"}
              />
            ))}
          </div>
          {[[7,45,25],[26,5,19],[28,9,9],[43,3,11],[86,62,26],[79,78,13],[11,71,12],[91,27,14]].map(([left, top, size]) =>
            <span className="hero-star" style={{left: left + "%", top: top + "%"}} key={left}><Sparkle size={size} /></span>)}
          <RevealPlayer />
        </div>
      </div>
    </section>
  );
}
