import type { ProductArt as Art } from "@/lib/catalogue";

/** Original line illustrations for format navigation. */
const drawings: Record<Art, React.ReactNode> = {
  magazine: (
    <>
      <path d="M60 60h80v120H60z" />
      <path d="M70 72h60v52H70zM70 136h60M70 148h44M70 160h52" />
      <path d="M140 64l8 4v116l-8-4" />
    </>
  ),
  polaroid: (
    <>
      <rect x="52" y="58" width="76" height="92" transform="rotate(-7 90 104)" />
      <rect x="60" y="66" width="60" height="60" transform="rotate(-7 90 104)" />
      <rect x="78" y="76" width="76" height="92" />
      <rect x="86" y="84" width="60" height="60" />
    </>
  ),
  poster: (
    <>
      <path d="M100 40l-30 18M100 40l30 18" />
      <circle cx="100" cy="40" r="3" />
      <rect x="56" y="58" width="88" height="124" />
      <path d="M64 160l24-30 18 20 12-12 18 22" />
      <circle cx="122" cy="84" r="8" />
    </>
  ),
  frame: (
    <>
      <rect x="50" y="56" width="100" height="128" />
      <rect x="62" y="68" width="76" height="104" />
      <path d="M70 160l20-26 16 18 10-10 14 18" />
      <path d="M128 184l10 16" />
    </>
  ),
  sticker: (
    <>
      <path d="M62 60h76v94l-22 22H62z" />
      <path d="M70 68h60v60H70z" />
      <path d="M116 176c0-14 8-22 22-22" />
      <path d="M116 176l22-22" strokeDasharray="3 4" />
    </>
  ),
  strip: (
    <>
      <rect x="76" y="34" width="48" height="172" />
      <rect x="83" y="42" width="34" height="34" />
      <rect x="83" y="82" width="34" height="34" />
      <rect x="83" y="122" width="34" height="34" />
      <rect x="83" y="162" width="34" height="34" />
    </>
  ),
  postcard: (
    <>
      <rect x="36" y="76" width="128" height="88" />
      <path d="M100 86v68M110 104h40M110 116h40M110 128h30" />
      <rect x="134" y="84" width="20" height="14" />
      <path d="M46 150l18-22 12 14 8-8 10 16" />
    </>
  ),
  calendar: (
    <>
      <rect x="54" y="48" width="92" height="140" />
      <path d="M54 118h92M76 42v12M124 42v12" />
      <path d="M64 108l20-24 14 14 10-10 14 20" />
      <path d="M66 132h8M84 132h8M102 132h8M120 132h8M66 148h8M84 148h8M102 148h8M120 148h8M66 164h8M84 164h8M102 164h8" />
    </>
  ),
  card: (
    <>
      <path d="M69 187 39 72q-1-5 4-6l70-18q5-1 6 4l4 15" />
      <rect x="70" y="67" width="88" height="124" rx="6" />
      <path d="M114 115c-12-14-32 2-19 16l19 18 19-18c13-14-7-30-19-16Z" />
      <path d="m84 80 4 7-4 7-4-7zM144 164l4 7-4 7-4-7z" />
    </>
  ),
  hamper: (
    <>
      <path d="M42 109v76h116v-76M34 84h132v25H34zM90 84v101m20-101v101" />
      <path d="M100 84C26 83 64 16 100 84c36-68 74-1 0 0ZM100 84 75 63m25 21 25-21" />
    </>
  ),
};

export function ProductArt({ art, className = "" }: { art: Art; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 200 240"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
    >
      {drawings[art]}
    </svg>
  );
}
