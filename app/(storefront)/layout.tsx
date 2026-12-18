import { BagProvider } from "@/components/commerce/bag";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { SiteJsonLd } from "@/components/seo/json-ld";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <BagProvider>
      <SmoothScroll />
      <SiteJsonLd />
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer />
    </BagProvider>
  );
}
