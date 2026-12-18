"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ProductImage } from "@/lib/catalogue";
import { CloseIcon } from "./bag";

function Magnifier({ out = false }: { out?: boolean }) {
  return (
    <svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" />
      <path d="M12.5 12.5 18 18M5.5 8h5" />
      {!out && <path d="M8 5.5v5" />}
    </svg>
  );
}

export function ProductGallery({ gallery }: { gallery: readonly ProductImage[] }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const photo = gallery[index];
  const multiple = gallery.length > 1;

  function step(direction: number) {
    setIndex((current) => (current + direction + gallery.length) % gallery.length);
    setZoom(false);
  }

  function toggleZoom() {
    setZoom(!zoom);
    const panel = viewport.current;
    if (panel && !zoom) {
      panel.focus();
      requestAnimationFrame(() => {
        panel.scrollTo((panel.scrollWidth - panel.clientWidth) / 2, (panel.scrollHeight - panel.clientHeight) / 2);
      });
    }
  }

  return (
    <div className="gift-gallery" role="group" aria-label="Product gallery">
      <button type="button" className="gift-portrait" onClick={() => modal.current?.showModal()} aria-haspopup="dialog">
        <Image
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1440px) 680px, (min-width: 900px) 48vw, 92vw"
        />
        {photo.mockup && <span className="gift-mockup">Concept mockup</span>}
        <span className="gift-icon"><Magnifier /><span className="sr-only">View larger image</span></span>
      </button>
      {multiple && (
        <div className="gift-thumbnails">
          {gallery.map((image, i) => (
            <button
              key={image.src}
              type="button"
              aria-label={`View image ${i + 1} of ${gallery.length}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <Image src={image.src} alt="" fill sizes="68px" />
            </button>
          ))}
        </div>
      )}
      <dialog
        className="gift-lightbox"
        ref={modal}
        onClose={() => setZoom(false)}
        aria-label="Larger product image"
        onKeyDown={(e) => {
          if (!multiple || zoom) return;
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="gift-viewer">
          <div className="gift-view-controls">
            {photo.mockup && <span>Concept mockup</span>}
            {multiple && (
              <>
                <button type="button" className="gift-icon" aria-label="Previous photo" onClick={() => step(-1)}>←</button>
                <span aria-live="polite">{index + 1} / {gallery.length}</span>
                <button type="button" className="gift-icon" aria-label="Next photo" onClick={() => step(1)}>→</button>
              </>
            )}
            <button type="button" className="gift-icon" aria-label={zoom ? "Zoom out" : "Zoom in"} onClick={toggleZoom}>
              <Magnifier out={zoom} />
            </button>
            <button type="button" className="gift-icon" aria-label="Close larger image" onClick={() => modal.current?.close()}><CloseIcon /></button>
          </div>
          <div ref={viewport} className="gift-viewport" tabIndex={zoom ? 0 : -1} aria-label="Scroll to pan the enlarged image" role="region">
            <button type="button" aria-label={zoom ? "Return to full view" : "Enlarge photo"} onClick={toggleZoom} data-zoom={zoom}>
              <Image src={photo.src} alt={photo.alt} fill sizes={zoom ? "200vw" : "(max-width: 870px) 96vw, 810px"} />
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
