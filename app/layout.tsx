import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/site";
import "./globals.css";
import "@/styles/studio.css";

const cormorant = localFont({
  variable: "--font-cormorant",
  src: [
    { path: "./fonts/cormorant.woff2", weight: "300 700" },
    { path: "./fonts/cormorant-italic.woff2", weight: "300 700", style: "italic" },
  ],
  display: "swap",
});

const montserrat = localFont({
  variable: "--font-montserrat",
  src: "./fonts/montserrat.woff2",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
  // No public domain yet: keep non-production deployments out of search indexes.
  robots: site.hasPublicDomain ? undefined : { index: false, follow: false },
};

/**
 * Runs while the HTML is parsed, before first paint. On a first Home visit it
 * marks <html data-intro> so the unboxing covers the page from the very first
 * frame instead of appearing after hydration (see components/hero/README.md).
 * Keep these checks in step with reveal-player.tsx.
 */
const introScript = `(function(){try{var d=document.documentElement,n=navigator.connection;if(location.pathname!=="/"||location.hash||sessionStorage.getItem("tinybox.opened.v1")==="1"||(n&&n.saveData)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.setAttribute("data-intro","")}catch(e){}})()`;

export const viewport: Viewport = {
  themeColor: "#5c1b2f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${montserrat.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
