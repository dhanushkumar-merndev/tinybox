import Link from "next/link";

/** Isolate the lettering from Tinybox's supplied transparent artwork. */
export function Wordmark() {
  return <Link href="/" aria-label="Tinybox home" className="tinybox-mark"><span>Tinybox</span></Link>;
}
