/**
 * Decorative motifs taken from the Tinybox business card: two facing
 * semicircles (hourglass), a double ring and four-point sparkles.
 * All are aria-hidden.
 */

export function Sparkle({ className = "", size = 16 }: { className?: string; size?: number }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path d="M12 0c.7 6.6 4.8 10.9 12 12-7.2 1.1-11.3 5.4-12 12-.7-6.6-4.8-10.9-12-12C7.2 10.9 11.3 6.6 12 0z" fill="currentColor" />
    </svg>
  );
}

/** Two semicircles meeting at their curves, as on the card. */
export function Hourglass({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" className={className}>
      <path d="M40 40h320a160 160 0 0 1-320 0z" fill="currentColor" />
      <path d="M40 360h320a160 160 0 0 0-320 0z" fill="currentColor" />
    </svg>
  );
}

/** Double ring (thin + thinner), as framed on the card front. */
export function DoubleRing({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 400 400" fill="none" className={className}>
      <circle cx="200" cy="200" r="196" stroke="currentColor" strokeWidth="2.5" pathLength={1} className="ring-path" />
      <circle cx="200" cy="200" r="184" stroke="currentColor" strokeWidth="1.25" pathLength={1} className="ring-path ring-path--delay" />
    </svg>
  );
}
