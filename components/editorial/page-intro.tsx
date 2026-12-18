import Image from "next/image";
import type { ReactNode } from "react";
import { Sparkle } from "./brand-motif";
import "@/styles/secondary.css";

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="paper-intro">
      <p className="eyebrow"><Sparkle size={13} />{eyebrow}</p>
      <h1>{title}</h1>
      {children}
    </header>
  );
}

export function StudioPhoto({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: ReactNode;
}) {
  return (
    <figure className="paper-photo">
      <div>
        <Image src={src} alt={alt} fill loading="eager" sizes="(min-width: 1440px) 680px, (min-width: 900px) 46vw, 89vw" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

type PolicySection = { id: string; heading: string; body: ReactNode };

export function PolicyPage({ title, sections }: { title: ReactNode; sections: PolicySection[] }) {
  return (
    <div className="container-page paper-policy">
      <PageIntro eyebrow="Policies" title={title}>
        <nav aria-label="On this page">
          {sections.map(({ id, heading }, index) => (
            <a key={id} href={`#${id}`}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              {heading}
            </a>
          ))}
        </nav>
      </PageIntro>
      <div className="paper-policy__text">
        {sections.map(({ id, heading, body }) => (
          <section key={id} aria-labelledby={id}>
            <h2 id={id} tabIndex={-1}>{heading}</h2>
            {body}
          </section>
        ))}
      </div>
    </div>
  );
}
